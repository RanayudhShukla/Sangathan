import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import api from '../utils/api';
import { 
  FileText, 
  ChevronLeft, 
  ChevronRight, 
  Loader,
  Calendar,
  Activity,
  User
} from 'lucide-react';

const ActivityLogs = () => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/activity-logs', {
        params: {
          page,
          limit: 15,
        },
      });
      if (res.data.success) {
        setLogs(res.data.data);
        setTotalPages(res.data.pagination.totalPages);
        setTotalItems(res.data.pagination.total);
      }
    } catch (error) {
      console.error('Error fetching logs:', error);
      addToast('Failed to load activity logs', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [page]);

  if (loading && page === 1) {
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <Loader className="w-10 h-10 animate-spin text-primary-655" />
      </div>
    );
  }

  // Security barrier
  if (user?.role !== 'ADMIN') {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white">Access Denied</h2>
        <p className="text-gray-400 mt-2">Only organization administrators can view audit logs.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Workspace Audit Logs</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Track workspace mutations, member additions, and authentication activities.
        </p>
      </div>

      {/* Logs List Table */}
      {logs.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-gray-150 dark:bg-darkcard dark:border-gray-800 text-center">
          <FileText size={48} className="text-gray-300 dark:text-gray-655 mb-3 mx-auto" />
          <h3 className="font-bold text-gray-900 dark:text-white">No audit logs found</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Activities will appear here once actions are performed in the workspace.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-gray-150 dark:bg-darkcard dark:border-gray-800 shadow-sm overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-55 border-b border-gray-150 dark:bg-gray-800/40 dark:border-gray-800 text-xs font-semibold text-gray-450">
                  <th className="px-6 py-4">Timestamp</th>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Action</th>
                  <th className="px-6 py-4">Entity Type</th>
                  <th className="px-6 py-4">Metadata</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-xs font-medium">
                {logs.map((log) => (
                  <tr key={log._id} className="hover:bg-gray-50/50 dark:hover:bg-gray-855/10 transition">
                    
                    {/* Timestamp */}
                    <td className="px-6 py-4 text-gray-550 dark:text-gray-400 flex items-center gap-1.5">
                      <Calendar size={13} className="text-gray-400" />
                      {new Date(log.timestamp).toLocaleString()}
                    </td>

                    {/* User */}
                    <td className="px-6 py-4">
                      {log.userId ? (
                        <div className="flex items-center gap-2">
                          <User size={13} className="text-gray-400" />
                          <span className="font-bold text-gray-850 dark:text-gray-200">{log.userId.name}</span>
                          <span className="text-[10px] text-gray-450">({log.userId.email})</span>
                        </div>
                      ) : (
                        <span className="text-gray-400 italic">Unknown User</span>
                      )}
                    </td>

                    {/* Action */}
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 font-bold text-primary-650 dark:text-primary-400">
                        <Activity size={12} />
                        {log.action.replace('_', ' ')}
                      </span>
                    </td>

                    {/* Entity Type */}
                    <td className="px-6 py-4 text-gray-600 dark:text-gray-400 font-semibold">
                      {log.entityType}
                    </td>

                    {/* Metadata */}
                    <td className="px-6 py-4 font-mono text-[10px] text-gray-450 dark:text-gray-450 max-w-xs truncate">
                      {JSON.stringify(log.metadata)}
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between bg-white px-4 py-3 rounded-2xl border border-gray-150 dark:bg-darkcard dark:border-gray-800 shadow-sm">
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Showing <span className="font-semibold text-gray-850 dark:text-white">{logs.length}</span> of{' '}
                <span className="font-semibold text-gray-850 dark:text-white">{totalItems}</span> logs
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage(prev => Math.max(prev - 1, 1))}
                  disabled={page === 1}
                  className="p-1.5 bg-gray-50 hover:bg-gray-100 dark:bg-[#0e1320] dark:hover:bg-gray-800 rounded-xl text-gray-500 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="text-sm font-semibold text-gray-750 dark:text-gray-300">
                  Page {page} of {totalPages}
                </span>
                <button
                  onClick={() => setPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={page === totalPages}
                  className="p-1.5 bg-gray-50 hover:bg-gray-100 dark:bg-[#0e1320] dark:hover:bg-gray-800 rounded-xl text-gray-500 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

    </div>
  );
};

export default ActivityLogs;
