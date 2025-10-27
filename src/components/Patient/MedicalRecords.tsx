import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { FileText, Calendar, User, Pill } from 'lucide-react';

interface MedicalRecord {
  id: string;
  diagnosis: string;
  symptoms: string;
  treatment: string;
  created_at: string;
  doctor_profiles: {
    profiles: {
      full_name: string;
    };
    specialization: string;
  };
}

interface Prescription {
  id: string;
  medication_name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
  created_at: string;
  doctor_profiles: {
    profiles: {
      full_name: string;
    };
  };
}

export default function MedicalRecords() {
  const { profile } = useAuth();
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'records' | 'prescriptions'>('records');

  useEffect(() => {
    loadData();
  }, [profile]);

  const loadData = async () => {
    if (!profile) return;

    try {
      const [recordsRes, prescriptionsRes] = await Promise.all([
        supabase
          .from('medical_records')
          .select(`
            *,
            doctor_profiles (
              profiles (
                full_name
              ),
              specialization
            )
          `)
          .eq('patient_id', profile.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('prescriptions')
          .select(`
            *,
            doctor_profiles (
              profiles (
                full_name
              )
            )
          `)
          .eq('patient_id', profile.id)
          .order('created_at', { ascending: false }),
      ]);

      if (recordsRes.error) throw recordsRes.error;
      if (prescriptionsRes.error) throw prescriptionsRes.error;

      setRecords(recordsRes.data || []);
      setPrescriptions(prescriptionsRes.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12 text-gray-600">Loading records...</div>;
  }

  return (
    <div>
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setActiveTab('records')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition ${
            activeTab === 'records'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <FileText className="w-4 h-4" />
          Medical Records
        </button>
        <button
          onClick={() => setActiveTab('prescriptions')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition ${
            activeTab === 'prescriptions'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <Pill className="w-4 h-4" />
          Prescriptions
        </button>
      </div>

      {activeTab === 'records' ? (
        records.length === 0 ? (
          <div className="text-center py-12 text-gray-600">No medical records found.</div>
        ) : (
          <div className="space-y-4">
            {records.map((record) => (
              <div key={record.id} className="border border-gray-200 rounded-xl p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="flex items-center gap-2 text-gray-600 mb-2">
                      <User className="w-4 h-4" />
                      <span className="text-sm">Dr. {record.doctor_profiles.profiles.full_name}</span>
                      <span className="text-gray-400">•</span>
                      <span className="text-sm">{record.doctor_profiles.specialization}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-500">
                      <Calendar className="w-4 h-4" />
                      <span className="text-sm">{new Date(record.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-semibold text-gray-700">Diagnosis</p>
                    <p className="text-sm text-gray-900">{record.diagnosis}</p>
                  </div>
                  {record.symptoms && (
                    <div>
                      <p className="text-sm font-semibold text-gray-700">Symptoms</p>
                      <p className="text-sm text-gray-900">{record.symptoms}</p>
                    </div>
                  )}
                  {record.treatment && (
                    <div>
                      <p className="text-sm font-semibold text-gray-700">Treatment</p>
                      <p className="text-sm text-gray-900">{record.treatment}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        prescriptions.length === 0 ? (
          <div className="text-center py-12 text-gray-600">No prescriptions found.</div>
        ) : (
          <div className="space-y-4">
            {prescriptions.map((prescription) => (
              <div key={prescription.id} className="border border-gray-200 rounded-xl p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{prescription.medication_name}</h3>
                    <div className="flex items-center gap-2 text-gray-600 mt-1">
                      <User className="w-4 h-4" />
                      <span className="text-sm">Prescribed by Dr. {prescription.doctor_profiles.profiles.full_name}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-500 mt-1">
                      <Calendar className="w-4 h-4" />
                      <span className="text-sm">{new Date(prescription.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div>
                    <p className="text-sm font-semibold text-gray-700">Dosage</p>
                    <p className="text-sm text-gray-900">{prescription.dosage}</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-700">Frequency</p>
                    <p className="text-sm text-gray-900">{prescription.frequency}</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-700">Duration</p>
                    <p className="text-sm text-gray-900">{prescription.duration}</p>
                  </div>
                </div>

                {prescription.instructions && (
                  <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm font-semibold text-gray-700">Instructions</p>
                    <p className="text-sm text-gray-900">{prescription.instructions}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}
