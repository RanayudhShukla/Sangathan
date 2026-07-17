import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import api from '../utils/api';
import { User, Mail, Camera, Loader, ShieldAlert } from 'lucide-react';

const Profile = () => {
  const { user, updateProfileState } = useAuth();
  const { addToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(
    user?.avatar ? `${import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'}${user.avatar}` : ''
  );
  const [loading, setLoading] = useState(false);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatar(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name) {
      addToast('Name is required', 'error');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('name', name);
    if (avatar) {
      formData.append('avatar', avatar);
    }

    try {
      const res = await api.put('/auth/profile', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (res.data.success) {
        addToast('Profile updated successfully!', 'success');
        updateProfileState(res.data.data);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      addToast(error.response?.data?.message || 'Failed to update profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Profile Settings</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Configure your personal profile details and avatar.</p>
      </div>

      {/* Main card */}
      <div className="bg-white rounded-2xl border border-gray-150 dark:bg-darkcard dark:border-gray-800 shadow-sm p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Avatar Upload block */}
          <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-gray-100 dark:border-gray-800">
            <div className="relative">
              {avatarPreview ? (
                <img 
                  src={avatarPreview} 
                  alt="Profile" 
                  className="w-24 h-24 rounded-full object-cover border-2 border-primary-500 shadow-sm" 
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-primary-100 text-primary-655 flex items-center justify-center font-bold text-3xl dark:bg-primary-950/30 dark:text-primary-400">
                  {user?.name ? user.name[0].toUpperCase() : 'U'}
                </div>
              )}
              <label 
                htmlFor="avatar-upload" 
                className="absolute bottom-0 right-0 p-1.5 bg-primary-600 hover:bg-primary-500 text-white rounded-full shadow-lg cursor-pointer transition"
                title="Change Avatar"
              >
                <Camera size={16} />
              </label>
              <input
                id="avatar-upload"
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </div>
            <div className="text-center sm:text-left">
              <h3 className="font-bold text-gray-900 dark:text-white text-sm">Upload New Avatar</h3>
              <p className="text-xs text-gray-450 dark:text-gray-400 mt-1">Allowed types: JPG, PNG, GIF, WEBP. Max size 5MB.</p>
            </div>
          </div>

          {/* Form fields */}
          <div className="space-y-4">
            
            {/* Name */}
            <div>
              <label htmlFor="profile-name" className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                Full Name
              </label>
              <div className="relative mt-1.5">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <User size={16} />
                </div>
                <input
                  id="profile-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-250 dark:bg-[#0e1320] dark:border-gray-800 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 text-sm"
                />
              </div>
            </div>

            {/* Email (Readonly) */}
            <div>
              <label htmlFor="profile-email" className="block text-xs font-bold text-gray-650 dark:text-gray-405 uppercase tracking-wider">
                Email Address (Read-only)
              </label>
              <div className="relative mt-1.5">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <Mail size={16} />
                </div>
                <input
                  id="profile-email"
                  type="email"
                  readOnly
                  disabled
                  value={user?.email || ''}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 bg-gray-50 text-gray-450 dark:bg-[#090d18] dark:border-gray-850 dark:text-gray-500 rounded-xl focus:outline-none text-sm cursor-not-allowed"
                />
              </div>
            </div>

            {/* Role Box */}
            <div className="flex gap-2.5 p-3.5 bg-gray-50 text-gray-550 border border-gray-200 dark:bg-gray-850/30 dark:text-gray-400 dark:border-gray-800 rounded-xl text-xs">
              <ShieldAlert size={18} className="flex-shrink-0 text-gray-450" />
              <span>
                Your current role is <span className="font-bold">{user?.role}</span>. Roles must be configured by organization administrators.
              </span>
            </div>

          </div>

          {/* Submit */}
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 bg-primary-650 hover:bg-primary-600 text-white font-bold rounded-xl text-sm shadow-md shadow-primary-500/10 transition disabled:opacity-75 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? <Loader className="w-4 h-4 animate-spin" /> : 'Save Changes'}
            </button>
          </div>

        </form>
      </div>

    </div>
  );
};

export default Profile;
