import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { useToast } from '../contexts/ToastContext';
import api from '../utils/api';
import Badge from '../components/Badge';
import Modal from '../components/Modal';
import { 
  FolderKanban, 
  Search, 
  Plus, 
  Edit3, 
  Trash2, 
  ChevronLeft, 
  ChevronRight, 
  Loader,
  Calendar,
  Layers,
  ArrowUpDown
} from 'lucide-react';
import { Link } from 'react-router-dom';

const Projects = () => {
  const { user } = useAuth();
  const socket = useSocket();
  const { addToast } = useToast();

  // Data States
  const [projects, setProjects] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Pagination, Filters, Search & Sorting States
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState('create'); // 'create' | 'edit'
  const [selectedProject, setSelectedProject] = useState(null);

  // Form States
  const [projectName, setProjectName] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [projectStatus, setProjectStatus] = useState('PLANNING');
  const [projectPriority, setProjectPriority] = useState('MEDIUM');
  const [selectedMembers, setSelectedMembers] = useState([]);

  // Fetch Projects Function
  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await api.get('/projects', {
        params: {
          page,
          limit: 6,
          search,
          status: statusFilter || undefined,
          priority: priorityFilter || undefined,
          sortBy,
          order,
        },
      });
      if (res.data.success) {
        setProjects(res.data.data);
        setTotalPages(res.data.pagination.totalPages);
        setTotalItems(res.data.pagination.total);
      }
    } catch (error) {
      console.error('Error fetching projects:', error);
      addToast('Failed to load projects', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Fetch Organization Members (for assignment dropdown)
  const fetchMembers = async () => {
    try {
      const res = await api.get('/members');
      if (res.data.success) {
        setMembers(res.data.data);
      }
    } catch (error) {
      console.error('Error fetching members:', error);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, [page, statusFilter, priorityFilter, sortBy, order]);

  useEffect(() => {
    fetchMembers();
  }, []);

  // Handle Search Input Change
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchProjects();
  };

  // Real-time socket sync
  useEffect(() => {
    if (!socket) return;

    const handleProjectUpdated = () => {
      fetchProjects();
    };

    socket.on('projectUpdated', handleProjectUpdated);

    return () => {
      socket.off('projectUpdated', handleProjectUpdated);
    };
  }, [socket]);

  // Open Create Modal
  const openCreateModal = () => {
    setModalType('create');
    setSelectedProject(null);
    setProjectName('');
    setProjectDescription('');
    setProjectStatus('PLANNING');
    setProjectPriority('MEDIUM');
    setSelectedMembers([]);
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (project) => {
    setModalType('edit');
    setSelectedProject(project);
    setProjectName(project.name);
    setProjectDescription(project.description || '');
    setProjectStatus(project.status);
    setProjectPriority(project.priority);
    setSelectedMembers(project.members ? project.members.map((m) => m._id || m) : []);
    setIsModalOpen(true);
  };

  // Handle Create / Edit Submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!projectName) {
      addToast('Project name is required', 'error');
      return;
    }

    try {
      if (modalType === 'create') {
        const res = await api.post('/projects', {
          name: projectName,
          description: projectDescription,
          status: projectStatus,
          priority: projectPriority,
          members: selectedMembers,
        });
        if (res.data.success) {
          addToast('Project created successfully', 'success');
          setIsModalOpen(false);
          fetchProjects();
        }
      } else {
        const res = await api.put(`/projects/${selectedProject._id}`, {
          name: projectName,
          description: projectDescription,
          status: projectStatus,
          priority: projectPriority,
          members: selectedMembers,
        });
        if (res.data.success) {
          addToast('Project updated successfully', 'success');
          setIsModalOpen(false);
          fetchProjects();
        }
      }
    } catch (error) {
      console.error('Error saving project:', error);
      addToast(error.response?.data?.message || 'Failed to save project', 'error');
    }
  };

  // Handle Delete Project
  const handleDelete = async (projectId) => {
    if (!window.confirm('Are you sure you want to delete this project? This will permanently delete the project and all tasks belonging to it.')) {
      return;
    }

    try {
      const res = await api.delete(`/projects/${projectId}`);
      if (res.data.success) {
        addToast('Project and tasks deleted successfully', 'success');
        fetchProjects();
      }
    } catch (error) {
      console.error('Error deleting project:', error);
      addToast(error.response?.data?.message || 'Failed to delete project', 'error');
    }
  };

  // Toggle member selection in form
  const handleToggleMember = (memberId) => {
    setSelectedMembers((prev) =>
      prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId]
    );
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Workspace Projects</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            View, organize, and administer your organization's core projects.
          </p>
        </div>
        {user?.role === 'ADMIN' && (
          <button
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-bold text-white bg-primary-650 hover:bg-primary-600 rounded-xl transition shadow-md shadow-primary-500/10"
          >
            <Plus size={16} /> Create Project
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col lg:flex-row gap-4 justify-between bg-white p-4 rounded-2xl border border-gray-150 dark:bg-darkcard dark:border-gray-800 shadow-sm">
        
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md w-full">
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-250 dark:bg-[#0e1320] dark:border-gray-800 dark:text-white dark:focus:border-primary-550 rounded-xl focus:outline-none text-sm"
          />
          <button type="submit" className="absolute left-3 top-2.5 text-gray-400">
            <Search size={16} />
          </button>
        </form>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 bg-gray-50 border border-gray-250 dark:bg-[#0e1320] dark:border-gray-800 dark:text-white rounded-xl focus:outline-none text-sm"
          >
            <option value="">All Statuses</option>
            <option value="PLANNING">Planning</option>
            <option value="ACTIVE">Active</option>
            <option value="COMPLETED">Completed</option>
            <option value="ON_HOLD">On Hold</option>
          </select>

          {/* Priority Filter */}
          <select
            value={priorityFilter}
            onChange={(e) => {
              setPriorityFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 bg-gray-50 border border-gray-250 dark:bg-[#0e1320] dark:border-gray-800 dark:text-white rounded-xl focus:outline-none text-sm"
          >
            <option value="">All Priorities</option>
            <option value="LOW">Low Priority</option>
            <option value="MEDIUM">Medium Priority</option>
            <option value="HIGH">High Priority</option>
          </select>

          {/* Sort By */}
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 bg-gray-50 border border-gray-250 dark:bg-[#0e1320] dark:border-gray-800 dark:text-white rounded-xl focus:outline-none text-sm"
          >
            <option value="createdAt">Date Created</option>
            <option value="name">Project Name</option>
            <option value="status">Status</option>
            <option value="priority">Priority</option>
          </select>

          {/* Order Toggle */}
          <button
            onClick={() => {
              setOrder(order === 'asc' ? 'desc' : 'asc');
              setPage(1);
            }}
            className="p-2 bg-gray-50 border border-gray-250 hover:bg-gray-100 dark:bg-[#0e1320] dark:border-gray-800 dark:text-white dark:hover:bg-gray-800 rounded-xl transition text-gray-550"
            title="Toggle sort direction"
          >
            <ArrowUpDown size={15} />
          </button>

        </div>

      </div>

      {/* Projects Grid */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader className="w-8 h-8 animate-spin text-primary-650" />
        </div>
      ) : projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center bg-white p-12 rounded-2xl border border-gray-150 dark:bg-darkcard dark:border-gray-800 text-center">
          <FolderKanban size={48} className="text-gray-300 dark:text-gray-650 mb-3" />
          <h3 className="font-bold text-gray-900 dark:text-white">No projects found</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Try resetting your filters or create a new project.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <div 
              key={project._id} 
              className="p-6 bg-white rounded-2xl border border-gray-150 dark:bg-darkcard dark:border-gray-800 shadow-sm hover:shadow-md transition flex flex-col justify-between h-[230px]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={project.status}>{project.status}</Badge>
                  <Badge variant={project.priority}>{project.priority}</Badge>
                </div>
                <h3 className="text-base font-bold text-gray-900 dark:text-white mt-4 hover:underline">
                  <Link to={`/projects/${project._id}`}>{project.name}</Link>
                </h3>
                <p className="text-xs text-gray-550 dark:text-gray-400 mt-2 line-clamp-2">
                  {project.description || 'No description provided.'}
                </p>
              </div>

              {/* Bottom stats/actions */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-1.5 text-xs text-gray-400">
                  <Calendar size={14} />
                  <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                </div>
                
                {/* Actions (if Admin) */}
                <div className="flex items-center gap-2">
                  <Link
                    to={`/projects/${project._id}`}
                    className="p-1.5 bg-gray-50 hover:bg-gray-100 dark:bg-[#0e1320] dark:hover:bg-gray-800 rounded-lg text-gray-500 hover:text-primary-650 transition text-xs font-semibold"
                  >
                    View Tasks
                  </Link>
                  {user?.role === 'ADMIN' && (
                    <>
                      <button
                        onClick={() => openEditModal(project)}
                        className="p-1.5 bg-gray-50 hover:bg-gray-100 dark:bg-[#0e1320] dark:hover:bg-gray-800 rounded-lg text-gray-450 hover:text-amber-500 transition"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(project._id)}
                        className="p-1.5 bg-gray-50 hover:bg-gray-100 dark:bg-[#0e1320] dark:hover:bg-gray-800 rounded-lg text-gray-450 hover:text-red-550 transition"
                      >
                        <Trash2 size={14} />
                      </button>
                    </>
                  )}
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white px-4 py-3 rounded-2xl border border-gray-150 dark:bg-darkcard dark:border-gray-800 shadow-sm">
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Showing <span className="font-semibold text-gray-800 dark:text-white">{projects.length}</span> of{' '}
            <span className="font-semibold text-gray-800 dark:text-white">{totalItems}</span> projects
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(prev => Math.max(prev - 1, 1))}
              disabled={page === 1}
              className="p-1.5 bg-gray-50 hover:bg-gray-100 dark:bg-[#0e1320] dark:hover:bg-gray-800 rounded-xl text-gray-500 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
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

      {/* Create/Edit Project Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={modalType === 'create' ? 'Create New Project' : 'Edit Project Details'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Project Name */}
          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Project Name</label>
            <input
              type="text"
              required
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="e.g. Website Overhaul"
              className="w-full mt-1.5 px-3.5 py-2 border border-gray-250 dark:bg-[#0e1320] dark:border-gray-800 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 text-sm"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Description</label>
            <textarea
              rows={3}
              value={projectDescription}
              onChange={(e) => setProjectDescription(e.target.value)}
              placeholder="Provide context and high-level milestones..."
              className="w-full mt-1.5 px-3.5 py-2 border border-gray-250 dark:bg-[#0e1320] dark:border-gray-800 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 text-sm"
            />
          </div>

          {/* Status & Priority */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Status</label>
              <select
                value={projectStatus}
                onChange={(e) => setProjectStatus(e.target.value)}
                className="w-full mt-1.5 px-3 py-2 border border-gray-250 dark:bg-[#0e1320] dark:border-gray-800 dark:text-white rounded-xl focus:outline-none text-sm"
              >
                <option value="PLANNING">Planning</option>
                <option value="ACTIVE">Active</option>
                <option value="COMPLETED">Completed</option>
                <option value="ON_HOLD">On Hold</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Priority</label>
              <select
                value={projectPriority}
                onChange={(e) => setProjectPriority(e.target.value)}
                className="w-full mt-1.5 px-3 py-2 border border-gray-250 dark:bg-[#0e1320] dark:border-gray-800 dark:text-white rounded-xl focus:outline-none text-sm"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>
          </div>

          {/* Members Assign */}
          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2">Assign Team Members</label>
            <div className="max-h-36 overflow-y-auto border border-gray-200 dark:border-gray-800 rounded-xl p-2 space-y-1.5 bg-gray-50/50 dark:bg-[#0e1320]">
              {members.map((member) => (
                <label 
                  key={member._id} 
                  className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer text-xs font-medium dark:text-gray-300"
                >
                  <input
                    type="checkbox"
                    checked={selectedMembers.includes(member._id)}
                    onChange={() => handleToggleMember(member._id)}
                    className="rounded text-primary-650 focus:ring-primary-500/20 border-gray-300 dark:bg-gray-900"
                  />
                  {member.name} ({member.email})
                </label>
              ))}
            </div>
          </div>

          {/* Submit */}
          <div className="flex gap-3 justify-end pt-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 border border-gray-200 hover:bg-gray-50 dark:border-gray-800 dark:text-white dark:hover:bg-gray-800 rounded-xl text-sm font-semibold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-primary-650 hover:bg-primary-600 text-white font-bold rounded-xl text-sm shadow-md shadow-primary-500/10 transition"
            >
              {modalType === 'create' ? 'Create Project' : 'Save Changes'}
            </button>
          </div>

        </form>
      </Modal>

    </div>
  );
};

export default Projects;
