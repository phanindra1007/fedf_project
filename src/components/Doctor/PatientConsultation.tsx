import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Plus, Save } from 'lucide-react';

interface Patient {
  id: string;
  full_name: string;
}

export default function PatientConsultation() {
  const { profile } = useAuth();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState('');
  const [selectedAppointment, setSelectedAppointment] = useState('');
  const [appointments, setAppointments] = useState<any[]>([]);
  const [activeForm, setActiveForm] = useState<'record' | 'prescription'>('record');

  const [recordForm, setRecordForm] = useState({
    diagnosis: '',
    symptoms: '',
    treatment: '',
  });

  const [prescriptionForm, setPrescriptionForm] = useState({
    medication_name: '',
    dosage: '',
    frequency: '',
    duration: '',
    instructions: '',
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadPatients();
  }, [profile]);

  useEffect(() => {
    if (selectedPatient) {
      loadAppointments(selectedPatient);
    }
  }, [selectedPatient]);

  const loadPatients = async () => {
    if (!profile) return;

    try {
      const { data, error } = await supabase
        .from('appointments')
        .select(`
          patient_id,
          profiles (
            id,
            full_name
          )
        `)
        .eq('doctor_id', profile.id)
        .eq('status', 'completed');

      if (error) throw error;

      const uniquePatients = Array.from(
        new Map(data?.map(item => [item.profiles.id, item.profiles])).values()
      );
      setPatients(uniquePatients as Patient[]);
    } catch (error) {
      console.error('Error loading patients:', error);
    }
  };

  const loadAppointments = async (patientId: string) => {
    if (!profile) return;

    try {
      const { data, error } = await supabase
        .from('appointments')
        .select('id, appointment_date, reason')
        .eq('doctor_id', profile.id)
        .eq('patient_id', patientId)
        .eq('status', 'completed')
        .order('appointment_date', { ascending: false });

      if (error) throw error;
      setAppointments(data || []);
    } catch (error) {
      console.error('Error loading appointments:', error);
    }
  };

  const handleSaveRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient || !selectedAppointment) return;

    setLoading(true);
    try {
      const { error } = await supabase.from('medical_records').insert({
        patient_id: selectedPatient,
        doctor_id: profile?.id,
        appointment_id: selectedAppointment,
        ...recordForm,
      });

      if (error) throw error;

      alert('Medical record saved successfully!');
      setRecordForm({ diagnosis: '', symptoms: '', treatment: '' });
    } catch (error: any) {
      alert(error.message || 'Failed to save record');
    } finally {
      setLoading(false);
    }
  };

  const handleSavePrescription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient || !selectedAppointment) return;

    setLoading(true);
    try {
      const { error } = await supabase.from('prescriptions').insert({
        patient_id: selectedPatient,
        doctor_id: profile?.id,
        appointment_id: selectedAppointment,
        ...prescriptionForm,
      });

      if (error) throw error;

      alert('Prescription saved successfully!');
      setPrescriptionForm({
        medication_name: '',
        dosage: '',
        frequency: '',
        duration: '',
        instructions: '',
      });
    } catch (error: any) {
      alert(error.message || 'Failed to save prescription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Select Patient</label>
          <select
            value={selectedPatient}
            onChange={(e) => {
              setSelectedPatient(e.target.value);
              setSelectedAppointment('');
            }}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">Choose a patient...</option>
            {patients.map((patient) => (
              <option key={patient.id} value={patient.id}>
                {patient.full_name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Select Appointment</label>
          <select
            value={selectedAppointment}
            onChange={(e) => setSelectedAppointment(e.target.value)}
            disabled={!selectedPatient}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent disabled:bg-gray-100"
          >
            <option value="">Choose an appointment...</option>
            {appointments.map((apt) => (
              <option key={apt.id} value={apt.id}>
                {new Date(apt.appointment_date).toLocaleDateString()} - {apt.reason}
              </option>
            ))}
          </select>
        </div>
      </div>

      {selectedPatient && selectedAppointment && (
        <>
          <div className="flex gap-2 mb-6">
            <button
              onClick={() => setActiveForm('record')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition ${
                activeForm === 'record'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Plus className="w-4 h-4" />
              Medical Record
            </button>
            <button
              onClick={() => setActiveForm('prescription')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition ${
                activeForm === 'prescription'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Plus className="w-4 h-4" />
              Prescription
            </button>
          </div>

          {activeForm === 'record' ? (
            <form onSubmit={handleSaveRecord} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Diagnosis</label>
                <input
                  type="text"
                  value={recordForm.diagnosis}
                  onChange={(e) => setRecordForm({ ...recordForm, diagnosis: e.target.value })}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Enter diagnosis"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Symptoms</label>
                <textarea
                  value={recordForm.symptoms}
                  onChange={(e) => setRecordForm({ ...recordForm, symptoms: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                  placeholder="Describe symptoms"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Treatment Plan</label>
                <textarea
                  value={recordForm.treatment}
                  onChange={(e) => setRecordForm({ ...recordForm, treatment: e.target.value })}
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                  placeholder="Describe treatment plan"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 w-full px-4 py-3 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {loading ? 'Saving...' : 'Save Medical Record'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSavePrescription} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Medication Name</label>
                <input
                  type="text"
                  value={prescriptionForm.medication_name}
                  onChange={(e) => setPrescriptionForm({ ...prescriptionForm, medication_name: e.target.value })}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="e.g., Amoxicillin"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Dosage</label>
                  <input
                    type="text"
                    value={prescriptionForm.dosage}
                    onChange={(e) => setPrescriptionForm({ ...prescriptionForm, dosage: e.target.value })}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="e.g., 500mg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Frequency</label>
                  <input
                    type="text"
                    value={prescriptionForm.frequency}
                    onChange={(e) => setPrescriptionForm({ ...prescriptionForm, frequency: e.target.value })}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="e.g., 3 times daily"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Duration</label>
                  <input
                    type="text"
                    value={prescriptionForm.duration}
                    onChange={(e) => setPrescriptionForm({ ...prescriptionForm, duration: e.target.value })}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="e.g., 7 days"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Instructions</label>
                <textarea
                  value={prescriptionForm.instructions}
                  onChange={(e) => setPrescriptionForm({ ...prescriptionForm, instructions: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                  placeholder="Additional instructions for the patient"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 w-full px-4 py-3 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {loading ? 'Saving...' : 'Save Prescription'}
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
}
