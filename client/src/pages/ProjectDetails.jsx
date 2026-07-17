import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { useToast } from '../contexts/ToastContext';
import api from '../utils/api';
import Badge from '../components/Badge';
import Modal from '../components/Modal';
import { 
  FolderKanban, 
  Loader, 
  Calendar, 
  ArrowLeft, 
  Plus, 
  CheckSquare, 
  UserPlus,
  Clock,
  ExternalLink
} from 'lucide-react';

const ProjectDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const socket = useSocket();
  const { addToast } = useToast();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tasksLoading, setTasksLoading] = useState(true);

  // Form States for creating a task
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [taskPriority, setTaskPriority] = useState('MEDIUM');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [taskAssignedTo, setTaskAssignedTo] = useState('');
  const [taskAttachment, setTaskAttachment] = useState(null);

  const fetchProjectDetails = async () => {
    try {
      const res = await api.get(`/projects/${id}`);
      if (res.data.success) {
        setProject(res.data.data);
      }
    } catch (error) {
      console.error('Error fetching project details:', error);
      addToast('Project not found or access denied', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchProjectTasks = async () => {
    setTasksLoading(true);
    try {
      const res = await api.get('/tasks', {
        params: {
          projectId: id,
          limit: 100, // Show all tasks for simplicity on details view
        },
      });
      if (res.data.success) {
        setTasks(res.data.data);
      }
    } catch (error) {
      console.error('Error fetching project tasks:', error);
    } finally {
      setTasksLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectDetails();
    fetchProjectTasks();
  }, [id]);

  // Real-time socket sync
  useEffect(() => {
    if (!socket) return;

    const handleTaskChange = () => {
      fetchProjectTasks();
    };

    const handleProjectUpdated = () => {
      fetchProjectDetails();
    };

    socket.on('taskCreated', handleTaskChange);
    socket.on('taskUpdated', handleTaskChange);
    socket.on('taskDeleted', handleTaskChange);
    socket.on('projectUpdated', handleProjectUpdated);

    return () => {
      socket.off('taskCreated', handleTaskChange);
      socket.off('taskUpdated', handleTaskChange);
      socket.off('taskDeleted', handleTaskChange);
      socket.off('projectUpdated', handleProjectUpdated);
    };
  }, [socket]);

  // Handle Task Creation
  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!taskTitle) {
      addToast('Task title is required', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('title', taskTitle);
    formData.append('description', taskDescription);
    formData.append('priority', taskPriority);
    formData.append('projectId', id);
    if (taskDueDate) formData.append('dueDate', taskDueDate);
    if (taskAssignedTo) formData.append('assignedTo', taskAssignedTo);
    if (taskAttachment) formData.append('attachment', taskAttachment);

    try {
      const res = await api.post('/tasks', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (res.data.success) {
        addToast('Task created successfully', 'success');
        setIsTaskModalOpen(false);
        // Reset states
        setTaskTitle('');
        setTaskDescription('');
        setTaskPriority('MEDIUM');
        setTaskDueDate('');
        setTaskAssignedTo('');
        setTaskAttachment(null);
        fetchProjectTasks();
      }
    } catch (error) {
      console.error('Error creating task:', error);
      addToast(error.response?.data?.message || 'Failed to create task', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <Loader className="w-10 h-10 animate-spin text-primary-650" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white">Project not found</h2>
        <p className="text-gray-400 mt-2">You might not have access to this resource.</p>
        <Link to="/projects" className="inline-flex items-center gap-2 mt-4 text-primary-600 font-bold hover:underline">
          <ArrowLeft size={16} /> Back to Projects
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Back Button */}
      <Link to="/projects" className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition">
        <ArrowLeft size={16} /> Back to projects list
      </Link>

      {/* Main Info Card */}
      <div className="bg-white p-6 rounded-2xl border border-gray-150 shadow-sm dark:bg-darkcard dark:border-gray-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <Badge variant={project.status}>{project.status}</Badge>
              <Badge variant={project.priority}>{project.priority}</Badge>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mt-3">{project.name}</h1>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <Calendar size={14} />
            <span>Created on {new Date(project.createdAt).toLocaleDateString()}</span>
          </div>
        </div>

        <p className="text-sm text-gray-650 dark:text-gray-400 leading-relaxed max-w-4xl">
          {project.description || 'No description provided for this project.'}
        </p>

        {/* Members */}
        <div className="pt-4 border-t border-gray-100 dark:border-gray-800 space-y-2">
          <h4 className="text-xs font-bold text-gray-450 uppercase tracking-wider">Project Team</h4>
          <div className="flex flex-wrap gap-2.5">
            {project.members?.length === 0 ? (
              <span className="text-xs text-gray-400">No members assigned to this project.</span>
            ) : (
              project.members?.map((member) => (
                <div key={member._id} className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gray-50 border border-gray-200 dark:bg-gray-800 dark:border-gray-700 text-xs font-semibold">
                  {member.avatar ? (
                    <img 
                      src={`${import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'}${member.avatar}`} 
                      alt="" 
                      className="w-4 h-4 rounded-full object-cover" 
                    />
                  ) : (
                    <div className="w-4 h-4 rounded-full bg-gray-200 text-gray-700 flex items-center justify-center font-bold text-[8px]">
                      {member.name[0]}
                    </div>
                  )}
                  <span>{member.name}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Task List Header */}
      <div className="flex items-center justify-between pt-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Project Tasks ({tasks.length})</h2>
          <p className="text-xs text-gray-400 mt-0.5">Tasks allocated under this roadmap.</p>
        </div>
        <button
          onClick={() => setIsTaskModalOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-primary-650 hover:bg-primary-600 rounded-lg transition"
        >
          <Plus size={14} /> Add Task
        </button>
      </div>

      {/* Tasks Table/List */}
      {tasksLoading ? (
        <div className="flex justify-center items-center py-10">
          <Loader className="w-6 h-6 animate-spin text-primary-650" />
        </div>
      ) : tasks.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-gray-150 dark:bg-darkcard dark:border-gray-800 text-center">
          <CheckSquare size={36} className="text-gray-300 dark:text-gray-650 mb-2 mx-auto" />
          <h3 className="font-bold text-sm text-gray-800 dark:text-white">No tasks created yet</h3>
          <p className="text-xs text-gray-400 mt-1">Get started by clicking the "Add Task" button.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-150 dark:bg-darkcard dark:border-gray-800 shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-150 dark:bg-gray-800/40 dark:border-gray-800 text-xs font-semibold text-gray-450">
                <th className="px-6 py-3">Task Title</th>
                <th className="px-6 py-3">Assignee</th>
                <th className="px-6 py-3">Priority</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Due Date</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-xs font-medium">
              {tasks.map((task) => (
                <tr key={task._id} className="hover:bg-gray-50/50 dark:hover:bg-gray-850/20 transition">
                  <td className="px-6 py-4">
                    <span className="font-bold text-gray-850 dark:text-gray-200">{task.title}</span>
                  </td>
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
                          <div className="w-5 h-5 rounded-full bg-primary-50 text-primary-650 flex items-center justify-center font-bold text-[8px] dark:bg-primary-950/20 dark:text-primary-400">
                            {task.assignedTo.name[0]}
                          </div>
                        )}
                        <span>{task.assignedTo.name}</span>
                      </div>
                    ) : (
                      <span className="text-gray-400 italic">Unassigned</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={task.priority}>{task.priority}</Badge>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={task.status}>{task.status}</Badge>
                  </td>
                  <td className="px-6 py-4">
                    {task.dueDate ? (
                      <span className="text-gray-500">{new Date(task.dueDate).toLocaleDateString()}</span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link
                      to="/tasks"
                      className="inline-flex items-center gap-1 text-primary-600 hover:underline"
                    >
                      Inspect <ExternalLink size={12} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Task Modal */}
      <Modal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        title="Add Task under Project"
      >
        <form onSubmit={handleCreateTask} className="space-y-4">
          
          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Task Title</label>
            <input
              type="text"
              required
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="e.g. Design Login Form"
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
              placeholder="Provide explicit steps/details..."
              className="w-full mt-1.5 px-3.5 py-2 border border-gray-250 dark:bg-[#0e1320] dark:border-gray-800 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 text-sm"
            />
          </div>

          {/* Due Date & Priority */}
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

          {/* Assignee */}
          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Assignee</label>
            <select
              value={taskAssignedTo}
              onChange={(e) => setTaskAssignedTo(e.target.value)}
              className="w-full mt-1.5 px-3 py-2 border border-gray-250 dark:bg-[#0e1320] dark:border-gray-800 dark:text-white rounded-xl focus:outline-none text-sm"
            >
              <option value="">Unassigned</option>
              {project.members?.map((member) => (
                <option key={member._id} value={member._id}>
                  {member.name} ({member.email})
                </option>
              ))}
            </select>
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
              onClick={() => setIsTaskModalOpen(false)}
              className="px-4 py-2 border border-gray-200 hover:bg-gray-55 dark:border-gray-800 dark:text-white dark:hover:bg-gray-800 rounded-xl text-sm font-semibold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-primary-650 hover:bg-primary-600 text-white font-bold rounded-xl text-sm shadow-md shadow-primary-500/10 transition"
            >
              Add Task
            </button>
          </div>

        </form>
      </Modal>

    </div>
  );
};

export default ProjectDetails;
