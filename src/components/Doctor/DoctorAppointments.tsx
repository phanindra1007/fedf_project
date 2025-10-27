import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Calendar, Clock, User, Phone, CheckCircle } from 'lucide-react';

interface Appointment {
  id: string;
  appointment_date: string;
  appointment_time: string;
  status: string;
  reason: string;
  notes: string;
  profiles: {
    full_name: string;
    phone: string;
    date_of_birth: string;
  };
}

export default function DoctorAppointments({ onUpdate }: { onUpdate: () => void }) {
  const { profile } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'scheduled' | 'completed'>('scheduled');

  useEffect(() => {
    loadAppointments();
  }, [profile]);

  const loadAppointments = async () => {
    if (!profile) return;

    try {
      const { data, error } = await supabase
        .from('appointments')
        .select(`
          *,
          profiles (
            full_name,
            phone,
            date_of_birth
          )
        `)
        .eq('doctor_id', profile.id)
        .neq('status', 'cancelled')
        .order('appointment_date', { ascending: true })
        .order('appointment_time', { ascending: true });

      if (error) throw error;
      setAppointments(data || []);
      onUpdate();
    } catch (error) {
      console.error('Error loading appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      const { error } = await supabase
        .from('appointments')
        .update({ status })
        .eq('id', id);

      if (error) throw error;

      if (status === 'completed') {
        const { error: updateError } = await supabase.rpc('increment', {
          row_id: profile?.id,
          table_name: 'doctor_profiles',
          column_name: 'total_consultations',
        });
        if (updateError) console.error('Error updating consultation count:', updateError);
      }

      loadAppointments();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const filteredAppointments = appointments.filter(apt =>
    filter === 'all' ? true : apt.status === filter
  );

  if (loading) {
    return <div className="text-center py-12 text-gray-600">Loading appointments...</div>;
  }

  return (
    <div>
      <div className="flex gap-2 mb-6">
        {['scheduled', 'completed', 'all'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status as any)}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              filter === status
                ? 'bg-green-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>

      {filteredAppointments.length === 0 ? (
        <div className="text-center py-12 text-gray-600">
          No {filter !== 'all' && filter} appointments found.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredAppointments.map((appointment) => (
            <div key={appointment.id} className="border border-gray-200 rounded-xl p-6 hover:shadow-md transition">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                    {appointment.profiles.full_name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{appointment.profiles.full_name}</h3>
                    {appointment.profiles.date_of_birth && (
                      <p className="text-sm text-gray-600">
                        Age: {new Date().getFullYear() - new Date(appointment.profiles.date_of_birth).getFullYear()}
                      </p>
                    )}
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  appointment.status === 'scheduled' ? 'bg-blue-100 text-blue-700' :
                  appointment.status === 'completed' ? 'bg-gray-100 text-gray-700' :
                  'bg-green-100 text-green-700'
                }`}>
                  {appointment.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="flex items-center gap-2 text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span className="text-sm">{new Date(appointment.appointment_date).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm">{appointment.appointment_time}</span>
                </div>
                {appointment.profiles.phone && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <Phone className="w-4 h-4" />
                    <span className="text-sm">{appointment.profiles.phone}</span>
                  </div>
                )}
              </div>

              <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                <p className="text-sm font-semibold text-gray-700">Reason for Visit</p>
                <p className="text-sm text-gray-900">{appointment.reason}</p>
                {appointment.notes && (
                  <>
                    <p className="text-sm font-semibold text-gray-700 mt-2">Patient Notes</p>
                    <p className="text-sm text-gray-900">{appointment.notes}</p>
                  </>
                )}
              </div>

              {appointment.status === 'scheduled' && (
                <div className="flex gap-2">
                  <button
                    onClick={() => updateStatus(appointment.id, 'ongoing')}
                    className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
                  >
                    Start Consultation
                  </button>
                  <button
                    onClick={() => updateStatus(appointment.id, 'completed')}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Mark Complete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
