import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import api from '../utils/api';
import Modal from '../components/Modal';
import { 
  Users, 
  Plus, 
  Trash2, 
  UserCheck, 
  Loader,
  Mail,
  Lock,
  User,
  ShieldAlert
} from 'lucide-react';

const Members = () => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Invite Modal States
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [invitePassword, setInvitePassword] = useState('');
  const [inviteRole, setInviteRole] = useState('MEMBER');

  const fetchMembers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/members');
      if (res.data.success) {
        setMembers(res.data.data);
      }
    } catch (error) {
      console.error('Error fetching members:', error);
      addToast('Failed to load organization members', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  // Handle Invite Member
  const handleInvite = async (e) => {
    e.preventDefault();
    if (!inviteName || !inviteEmail || !invitePassword) {
      addToast('Please fill in all fields', 'error');
      return;
    }

    try {
      const res = await api.post('/members', {
        name: inviteName,
        email: inviteEmail,
        password: invitePassword,
        role: inviteRole,
      });

      if (res.data.success) {
        addToast('Member invited successfully', 'success');
        setIsInviteModalOpen(false);
        // Reset Form
        setInviteName('');
        setInviteEmail('');
        setInvitePassword('');
        setInviteRole('MEMBER');
        fetchMembers();
      }
    } catch (error) {
      console.error('Error inviting member:', error);
      addToast(error.response?.data?.message || 'Failed to invite member', 'error');
    }
  };

  // Handle Role Change
  const handleRoleChange = async (memberId, newRole) => {
    try {
      const res = await api.put(`/members/${memberId}/role`, { role: newRole });
      if (res.data.success) {
        addToast('User role updated successfully', 'success');
        fetchMembers();
      }
    } catch (error) {
      console.error('Error updating user role:', error);
      addToast(error.response?.data?.message || 'Failed to update user role', 'error');
    }
  };

  // Handle Remove Member
  const handleRemove = async (member) => {
    if (member._id === user.id) {
      addToast('You cannot remove yourself from the organization', 'error');
      return;
    }

    if (!window.confirm(`Are you sure you want to remove ${member.name} from the organization? They will lose all access.`)) {
      return;
    }

    try {
      const res = await api.delete(`/members/${member._id}`);
      if (res.data.success) {
        addToast('Member removed successfully', 'success');
        fetchMembers();
      }
    } catch (error) {
      console.error('Error removing member:', error);
      addToast(error.response?.data?.message || 'Failed to remove member', 'error');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Workspace Members</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            View user rosters and administer workspace roles.
          </p>
        </div>
        {user?.role === 'ADMIN' && (
          <button
            onClick={() => setIsInviteModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-bold text-white bg-primary-650 hover:bg-primary-600 rounded-xl transition shadow-md shadow-primary-500/10"
          >
            <Plus size={16} /> Add Member
          </button>
        )}
      </div>

      {/* Members Grid / List */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader className="w-8 h-8 animate-spin text-primary-650" />
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-150 dark:bg-darkcard dark:border-gray-800 shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-55 border-b border-gray-150 dark:bg-gray-800/40 dark:border-gray-800 text-xs font-semibold text-gray-450">
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Role</th>
                {user?.role === 'ADMIN' && <th className="px-6 py-4 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-xs font-medium">
              {members.map((member) => (
                <tr key={member._id} className="hover:bg-gray-50/50 dark:hover:bg-gray-855/10 transition">
                  
                  {/* Name and avatar */}
                  <td className="px-6 py-4.5">
                    <div className="flex items-center gap-3">
                      {member.avatar ? (
                        <img 
                          src={`${import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'}${member.avatar}`} 
                          alt="" 
                          className="w-8 h-8 rounded-full object-cover border border-gray-200 dark:border-gray-700" 
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-650 flex items-center justify-center font-bold text-xs dark:bg-primary-950/40 dark:text-primary-400">
                          {member.name[0].toUpperCase()}
                        </div>
                      )}
                      <div>
                        <span className="font-bold text-gray-850 dark:text-gray-200 block">{member.name}</span>
                        {member._id === user.id && (
                          <span className="text-[10px] text-primary-500 font-semibold uppercase">You</span>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Email */}
                  <td className="px-6 py-4.5 text-gray-550 dark:text-gray-400">
                    {member.email}
                  </td>

                  {/* Role Selection / Badge */}
                  <td className="px-6 py-4.5">
                    {user?.role === 'ADMIN' && member._id !== user.id ? (
                      <select
                        value={member.role}
                        onChange={(e) => handleRoleChange(member._id, e.target.value)}
                        className="px-2 py-1 bg-gray-50 border border-gray-250 dark:bg-[#0e1320] dark:border-gray-800 dark:text-white rounded-lg focus:outline-none font-bold text-xs"
                      >
                        <option value="ADMIN">ADMIN</option>
                        <option value="MEMBER">MEMBER</option>
                      </select>
                    ) : (
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        member.role === 'ADMIN' 
                          ? 'bg-purple-50 text-purple-700 border border-purple-200 dark:bg-purple-950/20 dark:text-purple-400 dark:border-purple-900/40' 
                          : 'bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900/40'
                      }`}>
                        {member.role}
                      </span>
                    )}
                  </td>

                  {/* Delete actions (Admin only) */}
                  {user?.role === 'ADMIN' && (
                    <td className="px-6 py-4.5 text-right">
                      {member._id !== user.id ? (
                        <button
                          onClick={() => handleRemove(member)}
                          className="p-1.5 bg-gray-50 hover:bg-gray-100 dark:bg-[#0e1320] dark:hover:bg-gray-800 rounded-lg text-gray-450 hover:text-red-550 transition"
                          title="Remove user from workspace"
                        >
                          <Trash2 size={14} />
                        </button>
                      ) : (
                        <span className="text-[10px] text-gray-400 italic">Self</span>
                      )}
                    </td>
                  )}

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Invite Member Modal */}
      <Modal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        title="Invite New Team Member"
      >
        <form onSubmit={handleInvite} className="space-y-4">
          
          <div className="flex gap-2.5 p-3.5 bg-amber-50 text-amber-850 dark:bg-amber-950/20 dark:text-amber-400 border border-amber-250 dark:border-amber-900/50 rounded-xl text-xs">
            <ShieldAlert size={18} className="flex-shrink-0 text-amber-500" />
            <span>Newly invited members will receive an active login immediately inside your tenant organization.</span>
          </div>

          {/* Full Name */}
          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Full Name</label>
            <div className="relative mt-1.5">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                <User size={16} />
              </div>
              <input
                type="text"
                required
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                placeholder="e.g. Alice Smith"
                className="w-full pl-10 pr-4 py-2 border border-gray-250 dark:bg-[#0e1320] dark:border-gray-800 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 text-sm"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Email Address</label>
            <div className="relative mt-1.5">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                <Mail size={16} />
              </div>
              <input
                type="email"
                required
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full pl-10 pr-4 py-2 border border-gray-250 dark:bg-[#0e1320] dark:border-gray-800 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 text-sm"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Temporary Password</label>
            <div className="relative mt-1.5">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                <Lock size={16} />
              </div>
              <input
                type="password"
                required
                value={invitePassword}
                onChange={(e) => setInvitePassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2 border border-gray-250 dark:bg-[#0e1320] dark:border-gray-800 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 text-sm"
              />
            </div>
          </div>

          {/* Role */}
          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Initial Workspace Role</label>
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value)}
              className="w-full mt-1.5 px-3 py-2 border border-gray-255 dark:bg-[#0e1320] dark:border-gray-800 dark:text-white rounded-xl focus:outline-none text-sm"
            >
              <option value="MEMBER">MEMBER (Cannot configure org settings)</option>
              <option value="ADMIN">ADMIN (Full management privileges)</option>
            </select>
          </div>

          {/* Submit */}
          <div className="flex gap-3 justify-end pt-2">
            <button
              type="button"
              onClick={() => setIsInviteModalOpen(false)}
              className="px-4 py-2 border border-gray-200 hover:bg-gray-55 dark:border-gray-800 dark:text-white dark:hover:bg-gray-800 rounded-xl text-sm font-semibold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-primary-650 hover:bg-primary-600 text-white font-bold rounded-xl text-sm shadow-md shadow-primary-500/10 transition"
            >
              Invite User
            </button>
          </div>

        </form>
      </Modal>

    </div>
  );
};

export default Members;
