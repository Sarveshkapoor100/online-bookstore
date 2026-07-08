import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { getErrorMessage } from '../../utils/helpers';
import Alert from '../../components/common/Alert';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    zip_code: user?.address?.zip_code || '',
    country: user?.address?.country || 'India',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);
    try {
      await updateProfile({
        name: formData.name,
        phone: formData.phone,
        address: {
          street: formData.street,
          city: formData.city,
          state: formData.state,
          zip_code: formData.zip_code,
          country: formData.country,
        },
      });
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
    } catch (err) {
      setMessage({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  };

  const inputClass = 'w-full px-4 py-3 bg-surface-50 border border-surface-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all';

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 fade-in">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-lg">
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-surface-900">{user?.name}</h1>
          <p className="text-surface-500">{user?.email}</p>
          <span className="inline-block mt-1 px-2.5 py-0.5 bg-primary-50 text-primary-700 text-xs font-semibold rounded-full capitalize">{user?.role}</span>
        </div>
      </div>

      {message && <div className="mb-6"><Alert type={message.type} message={message.text} onClose={() => setMessage(null)} /></div>}

      <div className="bg-white rounded-2xl shadow-sm border border-surface-100 p-8">
        <h2 className="text-lg font-semibold text-surface-900 mb-6">Edit Profile</h2>

        <form onSubmit={handleSubmit} className="space-y-5" id="profile-form">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1.5">Full Name</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange} required className={inputClass} id="profile-name" />
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1.5">Phone</label>
              <input type="tel" name="phone" value={formData.phone} onChange={handleChange} className={inputClass} id="profile-phone" />
            </div>
          </div>

          <hr className="border-surface-200" />
          <h3 className="text-sm font-semibold text-surface-700 uppercase tracking-wider">Shipping Address</h3>

          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1.5">Street Address</label>
            <input type="text" name="street" value={formData.street} onChange={handleChange} className={inputClass} id="profile-street" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1.5">City</label>
              <input type="text" name="city" value={formData.city} onChange={handleChange} className={inputClass} id="profile-city" />
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1.5">State</label>
              <input type="text" name="state" value={formData.state} onChange={handleChange} className={inputClass} id="profile-state" />
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1.5">ZIP Code</label>
              <input type="text" name="zip_code" value={formData.zip_code} onChange={handleChange} className={inputClass} id="profile-zip" />
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1.5">Country</label>
              <input type="text" name="country" value={formData.country} onChange={handleChange} className={inputClass} id="profile-country" />
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-500 text-white font-semibold rounded-xl hover:from-primary-700 hover:to-primary-600 shadow-md hover:shadow-lg transition-all disabled:opacity-50" id="profile-submit">
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
