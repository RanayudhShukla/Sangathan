import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { useToast } from '../contexts/ToastContext';
import api from '../utils/api';
import { 
  FolderKanban, 
  CheckSquare, 
  Clock, 
  Activity, 
  Layers, 
  Plus,
  Loader
} from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();
  const socket = useSocket();
  const { addToast } = useToast();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const res = await api.get('/dashboard/stats');
      if (res.data.success) {
        setStats(res.data.data);
      }
    } catch (error) {
      console.error('Error fetching dashboard stats', error);
      addToast('Failed to load dashboard statistics', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  // Socket updates
  useEffect(() => {
    if (!socket) return;

    const handleTaskChange = () => {
      // Refresh stats on socket broadcasts
      fetchStats();
    };

    const handleProjectChange = () => {
      fetchStats();
    };

    socket.on('taskCreated', handleTaskChange);
    socket.on('taskUpdated', handleTaskChange);
    socket.on('taskDeleted', handleTaskChange);
    socket.on('projectUpdated', handleProjectChange);

    return () => {
      socket.off('taskCreated', handleTaskChange);
      socket.off('taskUpdated', handleTaskChange);
      socket.off('taskDeleted', handleTaskChange);
      socket.off('projectUpdated', handleProjectChange);
    };
  }, [socket]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[70vh]">
        <Loader className="w-10 h-10 animate-spin text-primary-600" />
      </div>
    );
  }

  const metrics = stats?.metrics || {
    totalProjects: 0,
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
  };

  return (
    <div className="space-y-6">
      
      {/* Welcome Banner */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Welcome back, {user?.name}!</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Here is what's happening at <span className="font-semibold text-gray-800 dark:text-gray-200">{user?.organizationId?.name}</span> today.
        </p>
      </div>

      {/* Grid of stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Metric 1 */}
        <div className="p-6 bg-white rounded-2xl border border-gray-150 shadow-sm dark:bg-darkcard dark:border-gray-800 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Projects</span>
            <h3 className="text-2xl font-black mt-1 text-gray-900 dark:text-white">{metrics.totalProjects}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400 flex items-center justify-center shadow-inner">
            <FolderKanban size={22} />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="p-6 bg-white rounded-2xl border border-gray-150 shadow-sm dark:bg-darkcard dark:border-gray-800 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Tasks</span>
            <h3 className="text-2xl font-black mt-1 text-gray-900 dark:text-white">{metrics.totalTasks}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-950/20 dark:text-purple-400 flex items-center justify-center shadow-inner">
            <CheckSquare size={22} />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="p-6 bg-white rounded-2xl border border-gray-150 shadow-sm dark:bg-darkcard dark:border-gray-800 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Completed Tasks</span>
            <h3 className="text-2xl font-black mt-1 text-gray-900 dark:text-white">{metrics.completedTasks}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-green-50 text-green-600 dark:bg-green-950/20 dark:text-green-400 flex items-center justify-center shadow-inner">
            <Layers size={22} />
          </div>
        </div>

        {/* Metric 4 */}
        <div className="p-6 bg-white rounded-2xl border border-gray-150 shadow-sm dark:bg-darkcard dark:border-gray-800 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Pending Tasks</span>
            <h3 className="text-2xl font-black mt-1 text-gray-900 dark:text-white">{metrics.pendingTasks}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400 flex items-center justify-center shadow-inner">
            <Clock size={22} />
          </div>
        </div>

      </div>

      {/* Main Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left: Recent Projects */}
        <div className="lg:col-span-2 p-6 bg-white rounded-2xl border border-gray-150 shadow-sm dark:bg-darkcard dark:border-gray-800 flex flex-col h-[400px]">
          <div className="flex items-center justify-between pb-4 border-b border-gray-150 dark:border-gray-800">
            <h2 className="text-base font-bold text-gray-900 dark:text-white">Recent Projects</h2>
            {user?.role === 'ADMIN' && (
              <Link 
                to="/projects" 
                className="inline-flex items-center gap-1 text-xs font-bold text-primary-600 hover:text-primary-500"
              >
                <Plus size={14} /> New Project
              </Link>
            )}
          </div>
          <div className="flex-1 overflow-y-auto mt-4 space-y-4 pr-1">
            {stats?.recentProjects?.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-sm text-gray-400">
                <FolderKanban size={36} className="text-gray-300 mb-2" />
                No projects yet.
              </div>
            ) : (
              stats?.recentProjects?.map((project) => (
                <div key={project._id} className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:border-primary-150 dark:border-gray-800 dark:hover:border-gray-700 hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition">
                  <div>
                    <Link to={`/projects/${project._id}`} className="font-bold text-sm text-gray-900 dark:text-white hover:text-primary-650 dark:hover:text-primary-400">
                      {project.name}
                    </Link>
                    <p className="text-xs text-gray-550 dark:text-gray-400 mt-1 line-clamp-1 max-w-[300px] sm:max-w-md">
                      {project.description || 'No description provided.'}
                    </p>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                    {project.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Recent Activity Log */}
        <div className="p-6 bg-white rounded-2xl border border-gray-150 shadow-sm dark:bg-darkcard dark:border-gray-800 flex flex-col h-[400px]">
          <div className="flex items-center justify-between pb-4 border-b border-gray-150 dark:border-gray-800">
            <h2 className="text-base font-bold text-gray-900 dark:text-white">Workspace Feed</h2>
            <Activity className="text-gray-450 dark:text-gray-500 w-4 h-4" />
          </div>
          <div className="flex-1 overflow-y-auto mt-4 space-y-4 pr-1">
            {stats?.recentActivity?.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-sm text-gray-400">
                <Activity size={36} className="text-gray-300 mb-2" />
                No activity logged yet.
              </div>
            ) : (
              stats?.recentActivity?.map((activity) => (
                <div key={activity._id} className="flex gap-3 text-xs">
                  {activity.userId?.avatar ? (
                    <img 
                      src={`${import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'}${activity.userId.avatar}`} 
                      alt="" 
                      className="w-7 h-7 rounded-full object-cover mt-0.5"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-gray-150 text-gray-700 flex items-center justify-center font-bold text-[10px] dark:bg-gray-800 dark:text-gray-300 mt-0.5">
                      {activity.userId?.name ? activity.userId.name[0].toUpperCase() : 'U'}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 dark:text-white truncate">
                      {activity.userId?.name || 'Unknown User'}
                    </p>
                    <p className="text-gray-550 dark:text-gray-400 mt-0.5">
                      <span className="font-medium text-primary-600 dark:text-primary-400">
                        {activity.action.replace('_', ' ')}
                      </span>{' '}
                      {activity.metadata?.name || activity.metadata?.title || ''}
                    </p>
                    <span className="text-[10px] text-gray-400 mt-1 block">
                      {new Date(activity.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
};

export default Dashboard;
