import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Calendar, Users, Star, LogOut, User, FileText, Settings } from 'lucide-react';
import DoctorAppointments from './DoctorAppointments';
import DoctorProfile from './DoctorProfile';
import PatientConsultation from './PatientConsultation';

export default function DoctorDashboard() {
  const { profile, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<'appointments' | 'profile' | 'consultation'>('appointments');
  const [stats, setStats] = useState({
    today: 0,
    total: 0,
    rating: 0,
  });

  useEffect(() => {
    loadStats();
  }, [profile]);

  const loadStats = async () => {
    if (!profile) return;

    const today = new Date().toISOString().split('T')[0];

    const [appointmentsRes, doctorRes] = await Promise.all([
      supabase
        .from('appointments')
        .select('status, appointment_date')
        .eq('doctor_id', profile.id),
      supabase
        .from('doctor_profiles')
        .select('rating, total_consultations')
        .eq('id', profile.id)
        .maybeSingle(),
    ]);

    if (appointmentsRes.data) {
      const todayCount = appointmentsRes.data.filter(
        a => a.appointment_date === today && a.status !== 'cancelled'
      ).length;

      setStats({
        today: todayCount,
        total: doctorRes.data?.total_consultations || 0,
        rating: doctorRes.data?.rating || 0,
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-green-600 p-2 rounded-lg">
              <User className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Doctor Portal</h1>
              <p className="text-sm text-gray-600">Dr. {profile?.full_name}</p>
            </div>
          </div>
          <button
            onClick={signOut}
            className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Today's Appointments</p>
                <p className="text-3xl font-bold text-green-600">{stats.today}</p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <Calendar className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Consultations</p>
                <p className="text-3xl font-bold text-blue-600">{stats.total}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Average Rating</p>
                <p className="text-3xl font-bold text-yellow-600">{stats.rating.toFixed(1)}</p>
              </div>
              <div className="bg-yellow-100 p-3 rounded-lg">
                <Star className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="border-b border-gray-200">
            <div className="flex">
              <button
                onClick={() => setActiveTab('appointments')}
                className={`flex-1 px-6 py-4 text-center font-medium transition ${
                  activeTab === 'appointments'
                    ? 'text-green-600 border-b-2 border-green-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Appointments
                </div>
              </button>
              <button
                onClick={() => setActiveTab('consultation')}
                className={`flex-1 px-6 py-4 text-center font-medium transition ${
                  activeTab === 'consultation'
                    ? 'text-green-600 border-b-2 border-green-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <FileText className="w-5 h-5" />
                  Consultations
                </div>
              </button>
              <button
                onClick={() => setActiveTab('profile')}
                className={`flex-1 px-6 py-4 text-center font-medium transition ${
                  activeTab === 'profile'
                    ? 'text-green-600 border-b-2 border-green-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <Settings className="w-5 h-5" />
                  Profile Settings
                </div>
              </button>
            </div>
          </div>

          <div className="p-6">
            {activeTab === 'appointments' && <DoctorAppointments onUpdate={loadStats} />}
            {activeTab === 'consultation' && <PatientConsultation />}
            {activeTab === 'profile' && <DoctorProfile />}
          </div>
        </div>
      </div>
    </div>
  );
}
