import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import api from '../utils/api';
import { Building, Globe, Loader, Save, ShieldCheck } from 'lucide-react';

const OrgSettings = () => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [org, setOrg] = useState(null);
  const [orgName, setOrgName] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchOrgDetails = async () => {
    try {
      const res = await api.get('/organizations');
      if (res.data.success) {
        setOrg(res.data.data);
        setOrgName(res.data.data.name);
      }
    } catch (error) {
      console.error('Error fetching org settings:', error);
      addToast('Failed to load organization settings', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrgDetails();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!orgName) {
      addToast('Organization name is required', 'error');
      return;
    }

    setSaving(true);
    try {
      const res = await api.put('/organizations', { name: orgName });
      if (res.data.success) {
        addToast('Organization settings updated successfully!', 'success');
        
        // Reload page or sync user session (since organizationName is loaded in user.organizationId)
        // A simple re-fetch of current organization does the job!
        fetchOrgDetails();
        // Since user session contains organizationName, we trigger window reload or reload profile
        // Let's notify user to refresh or we can refresh the window. Actually, we can dispatch an auth reload or just reload settings.
        // Reloading the page is clean, or we can just update local settings. Let's do a hard window reload to make the nav reflect the name change instantly!
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      }
    } catch (error) {
      console.error('Error saving organization settings:', error);
      addToast(error.response?.data?.message || 'Failed to update organization settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <Loader className="w-10 h-10 animate-spin text-primary-650" />
      </div>
    );
  }

  // Double check security
  if (user?.role !== 'ADMIN') {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white">Access Denied</h2>
        <p className="text-gray-400 mt-2">Only organization administrators can view this page.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Organization Settings</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Configure your multi-tenant workspace rules and branding.</p>
      </div>

      {/* Main card */}
      <div className="bg-white rounded-2xl border border-gray-150 dark:bg-darkcard dark:border-gray-800 shadow-sm p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div className="space-y-4">
            
            {/* Organization Name */}
            <div>
              <label htmlFor="org-name" className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                Organization Workspace Name
              </label>
              <div className="relative mt-1.5">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <Building size={16} />
                </div>
                <input
                  id="org-name"
                  type="text"
                  required
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  placeholder="e.g. Acme Corporation"
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-250 dark:bg-[#0e1320] dark:border-gray-800 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 text-sm"
                />
              </div>
            </div>

            {/* Organization Slug (Read-only) */}
            <div>
              <label htmlFor="org-slug" className="block text-xs font-bold text-gray-650 dark:text-gray-405 uppercase tracking-wider">
                Organization Slug (Read-only URL)
              </label>
              <div className="relative mt-1.5">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <Globe size={16} />
                </div>
                <input
                  id="org-slug"
                  type="text"
                  readOnly
                  disabled
                  value={org?.slug || ''}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 bg-gray-50 text-gray-450 dark:bg-[#090d18] dark:border-gray-850 dark:text-gray-550 rounded-xl focus:outline-none text-sm cursor-not-allowed font-mono"
                />
              </div>
            </div>

            {/* Workspace owner */}
            <div className="flex gap-2.5 p-3.5 bg-gray-50 text-gray-550 border border-gray-250 dark:bg-gray-850/30 dark:text-gray-400 dark:border-gray-800 rounded-xl text-xs">
              <ShieldCheck size={18} className="flex-shrink-0 text-gray-450" />
              <div>
                <span className="font-bold text-gray-800 dark:text-gray-200 block">Workspace Owner</span>
                <span className="mt-0.5 block">{org?.owner?.name || 'Loading owner name...'} ({org?.owner?.email})</span>
              </div>
            </div>

          </div>

          {/* Submit */}
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-primary-650 hover:bg-primary-600 text-white font-bold rounded-xl text-sm shadow-md shadow-primary-500/10 transition disabled:opacity-75 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {saving ? <Loader className="w-4 h-4 animate-spin" /> : <><Save size={16} /> Save Settings</>}
            </button>
          </div>

        </form>
      </div>

    </div>
  );
};

export default OrgSettings;
