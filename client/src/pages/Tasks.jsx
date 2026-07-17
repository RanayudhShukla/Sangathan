import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { useToast } from '../contexts/ToastContext';
import api from '../utils/api';
import Badge from '../components/Badge';
import Modal from '../components/Modal';
import { 
  CheckSquare, 
  Search, 
  Plus, 
  Edit3, 
  Trash2, 
  ChevronLeft, 
  ChevronRight, 
  Loader,
  Calendar,
  User,
  Paperclip,
  ArrowUpDown,
  Download
} from 'lucide-react';

const Tasks = () => {
  const { user } = useAuth();
  const socket = useSocket();
  const { addToast } = useToast();

  // Data States
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Pagination, Filters, Search & Sorting States
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [projectFilter, setProjectFilter] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('');
  const [sortBy, setSortBy] = useState('dueDate');
  const [order, setOrder] = useState('asc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState('create'); // 'create' | 'edit'
  const [selectedTask, setSelectedTask] = useState(null);

  // Form States
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [taskProjectId, setTaskProjectId] = useState('');
  const [taskStatus, setTaskStatus] = useState('TODO');
  const [taskPriority, setTaskPriority] = useState('MEDIUM');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [taskAssignedTo, setTaskAssignedTo] = useState('');
  const [taskAttachment, setTaskAttachment] = useState(null);

  // Fetch Tasks Function
  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await api.get('/tasks', {
        params: {
          page,
          limit: 10,
          search,
          status: statusFilter || undefined,
          priority: priorityFilter || undefined,
          projectId: projectFilter || undefined,
          assignedTo: assigneeFilter || undefined,
          sortBy,
          order,
        },
      });
      if (res.data.success) {
        setTasks(res.data.data);
        setTotalPages(res.data.pagination.totalPages);
        setTotalItems(res.data.pagination.total);
      }
    } catch (error) {
      console.error('Error fetching tasks:', error);
      addToast('Failed to load tasks', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Fetch Support Lists
  const fetchSupportData = async () => {
    try {
      const [projRes, membRes] = await Promise.all([
        api.get('/projects', { params: { limit: 100 } }),
        api.get('/members'),
      ]);
      if (projRes.data.success) setProjects(projRes.data.data);
      if (membRes.data.success) setMembers(membRes.data.data);
    } catch (error) {
      console.error('Error fetching supporting task lists:', error);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [page, statusFilter, priorityFilter, projectFilter, assigneeFilter, sortBy, order]);

  useEffect(() => {
    fetchSupportData();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchTasks();
  };

  // Real-time socket sync
  useEffect(() => {
    if (!socket) return;

    const handleTaskUpdated = () => {
      fetchTasks();
    };

    socket.on('taskCreated', handleTaskUpdated);
    socket.on('taskUpdated', handleTaskUpdated);
    socket.on('taskDeleted', handleTaskUpdated);

    return () => {
      socket.off('taskCreated', handleTaskUpdated);
      socket.off('taskUpdated', handleTaskUpdated);
      socket.off('taskDeleted', handleTaskUpdated);
    };
  }, [socket]);

  // Open Create Modal
  const openCreateModal = () => {
    setModalType('create');
    setSelectedTask(null);
    setTaskTitle('');
    setTaskDescription('');
    setTaskProjectId(projects[0]?._id || '');
    setTaskStatus('TODO');
    setTaskPriority('MEDIUM');
    setTaskDueDate('');
    setTaskAssignedTo('');
    setTaskAttachment(null);
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (task) => {
    setModalType('edit');
    setSelectedTask(task);
    setTaskTitle(task.title);
    setTaskDescription(task.description || '');
    setTaskProjectId(task.projectId?._id || task.projectId || '');
    setTaskStatus(task.status);
    setTaskPriority(task.priority);
    setTaskDueDate(task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '');
    setTaskAssignedTo(task.assignedTo?._id || task.assignedTo || '');
    setTaskAttachment(null); // Clear file selection
    setIsModalOpen(true);
  };

  // Handle Form Submission (Create or Edit)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!taskTitle) {
      addToast('Task title is required', 'error');
      return;
    }
    if (!taskProjectId) {
      addToast('Please select a project', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('title', taskTitle);
    formData.append('description', taskDescription);
    formData.append('projectId', taskProjectId);
    formData.append('status', taskStatus);
    formData.append('priority', taskPriority);
    if (taskDueDate) formData.append('dueDate', taskDueDate);
    formData.append('assignedTo', taskAssignedTo || '');
    if (taskAttachment) formData.append('attachment', taskAttachment);

    try {
      if (modalType === 'create') {
        const res = await api.post('/tasks', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        if (res.data.success) {
          addToast('Task created successfully', 'success');
          setIsModalOpen(false);
          fetchTasks();
        }
      } else {
        const res = await api.put(`/tasks/${selectedTask._id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        if (res.data.success) {
          addToast('Task updated successfully', 'success');
          setIsModalOpen(false);
          fetchTasks();
        }
      }
    } catch (error) {
      console.error('Error saving task:', error);
      addToast(error.response?.data?.message || 'Failed to save task', 'error');
    }
  };

  // Handle Delete Task
  const handleDelete = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return;
    }

    try {
      const res = await api.delete(`/tasks/${taskId}`);
      if (res.data.success) {
        addToast('Task deleted successfully', 'success');
        fetchTasks();
      }
    } catch (error) {
      console.error('Error deleting task:', error);
      addToast(error.response?.data?.message || 'Failed to delete task', 'error');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Workspace Tasks</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Create, assign, update, and manage your team's tactical backlog items.
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-bold text-white bg-primary-650 hover:bg-primary-600 rounded-xl transition shadow-md shadow-primary-500/10"
        >
          <Plus size={16} /> Create Task
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-4 bg-white p-4 rounded-2xl border border-gray-150 dark:bg-darkcard dark:border-gray-800 shadow-sm">
        
        {/* Row 1: Search & sorting */}
        <div className="flex flex-col lg:flex-row gap-4 justify-between w-full">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md w-full">
            <input
              type="text"
              placeholder="Search tasks by title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-gray-55 border border-gray-250 dark:bg-[#0e1320] dark:border-gray-800 dark:text-white rounded-xl focus:outline-none text-sm"
            />
            <button type="submit" className="absolute left-3 top-2.5 text-gray-400">
              <Search size={16} />
            </button>
          </form>

          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-450 dark:text-gray-450 font-bold uppercase tracking-wider">Sort By</span>
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 bg-gray-50 border border-gray-250 dark:bg-[#0e1320] dark:border-gray-800 dark:text-white rounded-xl focus:outline-none text-sm"
            >
              <option value="dueDate">Due Date</option>
              <option value="title">Title</option>
              <option value="priority">Priority</option>
              <option value="status">Status</option>
              <option value="createdAt">Date Created</option>
            </select>
            <button
              onClick={() => {
                setOrder(order === 'asc' ? 'desc' : 'asc');
                setPage(1);
              }}
              className="p-2 bg-gray-55 border border-gray-250 hover:bg-gray-100 dark:bg-[#0e1320] dark:border-gray-800 dark:text-white dark:hover:bg-gray-800 rounded-xl transition text-gray-550"
            >
              <ArrowUpDown size={15} />
            </button>
          </div>
        </div>

        {/* Row 2: Categorized filters */}
        <div className="flex flex-wrap items-center gap-3 border-t border-gray-100 dark:border-gray-800 pt-3">
          
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-1.5 bg-gray-50 border border-gray-255 dark:bg-[#0e1320] dark:border-gray-800 dark:text-white rounded-xl focus:outline-none text-xs font-semibold"
          >
            <option value="">All Statuses</option>
            <option value="TODO">To Do</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="REVIEW">Review</option>
            <option value="DONE">Done</option>
          </select>

          {/* Priority Filter */}
          <select
            value={priorityFilter}
            onChange={(e) => {
              setPriorityFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-1.5 bg-gray-50 border border-gray-255 dark:bg-[#0e1320] dark:border-gray-800 dark:text-white rounded-xl focus:outline-none text-xs font-semibold"
          >
            <option value="">All Priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>

          {/* Project Filter */}
          <select
            value={projectFilter}
            onChange={(e) => {
              setProjectFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-1.5 bg-gray-50 border border-gray-255 dark:bg-[#0e1320] dark:border-gray-800 dark:text-white rounded-xl focus:outline-none text-xs font-semibold"
          >
            <option value="">All Projects</option>
            {projects.map((proj) => (
              <option key={proj._id} value={proj._id}>
                {proj.name}
              </option>
            ))}
          </select>

          {/* Assignee Filter */}
          <select
            value={assigneeFilter}
            onChange={(e) => {
              setAssigneeFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-1.5 bg-gray-50 border border-gray-255 dark:bg-[#0e1320] dark:border-gray-800 dark:text-white rounded-xl focus:outline-none text-xs font-semibold"
          >
            <option value="">All Assignees</option>
            {members.map((memb) => (
              <option key={memb._id} value={memb._id}>
                {memb.name}
              </option>
            ))}
          </select>

        </div>

      </div>

      {/* Task List Grid */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader className="w-8 h-8 animate-spin text-primary-650" />
        </div>
      ) : tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center bg-white p-12 rounded-2xl border border-gray-150 dark:bg-darkcard dark:border-gray-800 text-center">
          <CheckSquare size={48} className="text-gray-300 dark:text-gray-650 mb-3" />
          <h3 className="font-bold text-gray-900 dark:text-white">No tasks found</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Try resetting your filters or create a new task.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-150 dark:bg-darkcard dark:border-gray-800 shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-150 dark:bg-gray-800/40 dark:border-gray-800 text-xs font-semibold text-gray-450">
                <th className="px-6 py-3.5">Task Info</th>
                <th className="px-6 py-3.5">Project</th>
                <th className="px-6 py-3.5">Assignee</th>
                <th className="px-6 py-3.5">Priority</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5">Due Date</th>
                <th className="px-6 py-3.5">Attachments</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-xs font-medium">
              {tasks.map((task) => (
                <tr key={task._id} className="hover:bg-gray-50/50 dark:hover:bg-gray-850/20 transition">
                  
                  {/* Title & Description */}
                  <td className="px-6 py-4 max-w-xs">
                    <span className="font-bold text-gray-850 dark:text-gray-200 block truncate">{task.title}</span>
                    <span className="text-[10px] text-gray-450 block truncate mt-0.5">{task.description || 'No description'}</span>
                  </td>

                  {/* Project */}
                  <td className="px-6 py-4">
                    <span className="text-gray-600 dark:text-gray-400 font-semibold">{task.projectId?.name || 'Unknown'}</span>
                  </td>

                  {/* Assignee */}
                  <td className="px-6 py-4">
                    {task.assignedTo ? (
                      <div className="flex items-center gap-1.5">
                        {task.assignedTo.avatar ? (
                          <img 
                            src={`${import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'}${task.assignedTo.avatar}`} 
                            alt="" 
                            className="w-5 h-5 rounded-full object-cover" 
                          />
                        ) : (
                          <div className="w-5 h-5 rounded-full bg-primary-100 text-primary-650 flex items-center justify-center font-bold text-[8px] dark:bg-primary-950/20 dark:text-primary-400">
                            {task.assignedTo.name[0]}
                          </div>
                        )}
                        <span>{task.assignedTo.name}</span>
                      </div>
                    ) : (
                      <span className="text-gray-400 italic">Unassigned</span>
                    )}
                  </td>

                  {/* Priority */}
                  <td className="px-6 py-4">
                    <Badge variant={task.priority}>{task.priority}</Badge>
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4">
                    <Badge variant={task.status}>{task.status}</Badge>
                  </td>

                  {/* Due Date */}
                  <td className="px-6 py-4">
                    {task.dueDate ? (
                      <span className="text-gray-550 dark:text-gray-400 flex items-center gap-1">
                        <Calendar size={13} className="text-gray-400" />
                        {new Date(task.dueDate).toLocaleDateString()}
                      </span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>

                  {/* Attachment link */}
                  <td className="px-6 py-4">
                    {task.attachment ? (
                      <a
                        href={`${import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'}${task.attachment}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-primary-600 hover:text-primary-500 font-bold"
                        title="Download attachment"
                      >
                        <Paperclip size={13} /> File <Download size={10} />
                      </a>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => openEditModal(task)}
                        className="p-1.5 bg-gray-50 hover:bg-gray-100 dark:bg-[#0e1320] dark:hover:bg-gray-800 rounded-lg text-gray-450 hover:text-amber-500 transition"
                        title="Edit task details"
                      >
                        <Edit3 size={13} />
                      </button>
                      
                      {/* Delete (Admin Only) */}
                      {user?.role === 'ADMIN' && (
                        <button
                          onClick={() => handleDelete(task._id)}
                          className="p-1.5 bg-gray-50 hover:bg-gray-100 dark:bg-[#0e1320] dark:hover:bg-gray-800 rounded-lg text-gray-450 hover:text-red-550 transition"
                          title="Delete task"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white px-4 py-3 rounded-2xl border border-gray-150 dark:bg-darkcard dark:border-gray-800 shadow-sm">
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Showing <span className="font-semibold text-gray-800 dark:text-white">{tasks.length}</span> of{' '}
            <span className="font-semibold text-gray-800 dark:text-white">{totalItems}</span> tasks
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

      {/* Create / Edit Task Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={modalType === 'create' ? 'Create New Task' : 'Edit Task Details'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Task Title</label>
            <input
              type="text"
              required
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="e.g. Draft PR Document"
              className="w-full mt-1.5 px-3.5 py-2 border border-gray-250 dark:bg-[#0e1320] dark:border-gray-800 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 text-sm"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Description</label>
            <textarea
              rows={2}
              value={taskDescription}
              onChange={(e) => setTaskDescription(e.target.value)}
              placeholder="Explain the objectives of this task..."
              className="w-full mt-1.5 px-3.5 py-2 border border-gray-250 dark:bg-[#0e1320] dark:border-gray-800 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 text-sm"
            />
          </div>

          {/* Project Select */}
          {modalType === 'create' && (
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Project roadmap</label>
              <select
                value={taskProjectId}
                onChange={(e) => setTaskProjectId(e.target.value)}
                className="w-full mt-1.5 px-3 py-2 border border-gray-250 dark:bg-[#0e1320] dark:border-gray-800 dark:text-white rounded-xl focus:outline-none text-sm"
              >
                <option value="" disabled>Select parent project</option>
                {projects.map((proj) => (
                  <option key={proj._id} value={proj._id}>
                    {proj.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Status & Priority */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Status</label>
              <select
                value={taskStatus}
                onChange={(e) => setTaskStatus(e.target.value)}
                className="w-full mt-1.5 px-3 py-2 border border-gray-250 dark:bg-[#0e1320] dark:border-gray-800 dark:text-white rounded-xl focus:outline-none text-sm"
              >
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="REVIEW">Review</option>
                <option value="DONE">Done</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Priority</label>
              <select
                value={taskPriority}
                onChange={(e) => setTaskPriority(e.target.value)}
                className="w-full mt-1.5 px-3 py-2 border border-gray-250 dark:bg-[#0e1320] dark:border-gray-800 dark:text-white rounded-xl focus:outline-none text-sm"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>
          </div>

          {/* Due Date & Assignee */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Due Date</label>
              <input
                type="date"
                value={taskDueDate}
                onChange={(e) => setTaskDueDate(e.target.value)}
                className="w-full mt-1.5 px-3.5 py-2 border border-gray-250 dark:bg-[#0e1320] dark:border-gray-800 dark:text-white rounded-xl focus:outline-none text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Assignee</label>
              <select
                value={taskAssignedTo}
                onChange={(e) => setTaskAssignedTo(e.target.value)}
                className="w-full mt-1.5 px-3 py-2 border border-gray-250 dark:bg-[#0e1320] dark:border-gray-800 dark:text-white rounded-xl focus:outline-none text-sm"
              >
                <option value="">Unassigned</option>
                {members.map((memb) => (
                  <option key={memb._id} value={memb._id}>
                    {memb.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Attachment */}
          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Attachment File</label>
            <input
              type="file"
              onChange={(e) => setTaskAttachment(e.target.files[0])}
              className="w-full mt-1.5 text-sm dark:text-gray-300"
            />
          </div>

          {/* Submit */}
          <div className="flex gap-3 justify-end pt-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 border border-gray-250 hover:bg-gray-55 dark:border-gray-800 dark:text-white dark:hover:bg-gray-800 rounded-xl text-sm font-semibold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-primary-650 hover:bg-primary-600 text-white font-bold rounded-xl text-sm shadow-md shadow-primary-500/10 transition"
            >
              {modalType === 'create' ? 'Create Task' : 'Save Changes'}
            </button>
          </div>

        </form>
      </Modal>

    </div>
  );
};

export default Tasks;
