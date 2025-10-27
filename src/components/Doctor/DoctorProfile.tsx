import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Save, User } from 'lucide-react';

export default function DoctorProfile() {
  const { profile } = useAuth();
  const [doctorProfile, setDoctorProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    specialization: '',
    license_number: '',
    qualification: '',
    experience_years: 0,
    consultation_fee: 0,
    bio: '',
  });

  useEffect(() => {
    loadDoctorProfile();
  }, [profile]);

  const loadDoctorProfile = async () => {
    if (!profile) return;

    try {
      const { data, error } = await supabase
        .from('doctor_profiles')
        .select('*')
        .eq('id', profile.id)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') throw error;

      if (data) {
        setDoctorProfile(data);
        setFormData({
          specialization: data.specialization,
          license_number: data.license_number,
          qualification: data.qualification,
          experience_years: data.experience_years,
          consultation_fee: data.consultation_fee,
          bio: data.bio || '',
        });
      }
    } catch (error) {
      console.error('Error loading doctor profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      if (doctorProfile) {
        const { error } = await supabase
          .from('doctor_profiles')
          .update(formData)
          .eq('id', profile?.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('doctor_profiles')
          .insert({
            id: profile?.id,
            ...formData,
          });

        if (error) throw error;
      }

      alert('Profile updated successfully!');
      loadDoctorProfile();
    } catch (error: any) {
      alert(error.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12 text-gray-600">Loading profile...</div>;
  }

  return (
    <div>
      <div className="mb-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center text-white text-3xl font-bold">
            {profile?.full_name.charAt(0)}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Dr. {profile?.full_name}</h2>
            <p className="text-gray-600">{profile?.email}</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Specialization</label>
            <input
              type="text"
              value={formData.specialization}
              onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="e.g., Cardiology, Pediatrics"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">License Number</label>
            <input
              type="text"
              value={formData.license_number}
              onChange={(e) => setFormData({ ...formData, license_number: e.target.value })}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Medical license number"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Qualification</label>
          <input
            type="text"
            value={formData.qualification}
            onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="e.g., MBBS, MD"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Years of Experience</label>
            <input
              type="number"
              value={formData.experience_years}
              onChange={(e) => setFormData({ ...formData, experience_years: parseInt(e.target.value) })}
              required
              min="0"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Consultation Fee ($)</label>
            <input
              type="number"
              value={formData.consultation_fee}
              onChange={(e) => setFormData({ ...formData, consultation_fee: parseFloat(e.target.value) })}
              required
              min="0"
              step="0.01"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
          <textarea
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            rows={4}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
            placeholder="Tell patients about yourself, your expertise, and approach to healthcare..."
          />
        </div>

        {doctorProfile && (
          <div className="p-4 bg-green-50 rounded-lg">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-sm text-gray-600">Verification Status</p>
                <p className={`font-bold ${doctorProfile.is_verified ? 'text-green-600' : 'text-orange-600'}`}>
                  {doctorProfile.is_verified ? 'Verified' : 'Pending'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Rating</p>
                <p className="font-bold text-yellow-600">{doctorProfile.rating.toFixed(1)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Consultations</p>
                <p className="font-bold text-blue-600">{doctorProfile.total_consultations}</p>
              </div>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 w-full px-4 py-3 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
}
