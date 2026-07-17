import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { 
  LayoutDashboard, 
  FolderKanban, 
  CheckSquare, 
  Users, 
  FileText, 
  User, 
  Settings, 
  LogOut, 
  Sun, 
  Moon, 
  Menu, 
  X, 
  ChevronDown 
} from 'lucide-react';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, role: 'ANY' },
    { name: 'Projects', path: '/projects', icon: FolderKanban, role: 'ANY' },
    { name: 'Tasks', path: '/tasks', icon: CheckSquare, role: 'ANY' },
    { name: 'Members', path: '/members', icon: Users, role: 'ANY' },
    { name: 'Activity Logs', path: '/activity-logs', icon: FileText, role: 'ADMIN' },
    { name: 'Profile', path: '/profile', icon: User, role: 'ANY' },
    { name: 'Org Settings', path: '/settings', icon: Settings, role: 'ADMIN' },
  ];

  // Filter links by user role
  const filteredLinks = navLinks.filter(
    (link) => link.role === 'ANY' || (link.role === 'ADMIN' && user?.role === 'ADMIN')
  );

  const isActive = (path) => location.pathname === path;

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-[#080b11]">
      
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-45 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col w-64 border-r border-gray-200 bg-white dark:bg-[#0e1320] dark:border-gray-800 transition-transform duration-300 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center text-white font-bold text-lg shadow-md shadow-primary-500/20">
              S
            </div>
            <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-primary-600 to-indigo-600 bg-clip-text text-transparent dark:from-primary-400 dark:to-indigo-400">
              Sangathan
            </span>
          </div>
          <button 
            className="lg:hidden p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {filteredLinks.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.path);
            return (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3.5 px-4 py-3 text-sm font-semibold rounded-xl transition ${
                  active
                    ? 'bg-primary-50 text-primary-600 dark:bg-primary-950/20 dark:text-primary-400'
                    : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800/50 dark:hover:text-white'
                }`}
              >
                <Icon size={18} className={active ? 'text-primary-600 dark:text-primary-400' : 'text-gray-400 dark:text-gray-500'} />
                {link.name}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer User Info */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-3 p-2 rounded-xl bg-gray-50 dark:bg-[#151b2c]">
            {user?.avatar ? (
              <img 
                src={`${import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'}${user.avatar}`} 
                alt="Avatar" 
                className="w-9 h-9 rounded-full object-cover border border-gray-250 dark:border-gray-700" 
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-primary-100 text-primary-650 flex items-center justify-center font-bold text-sm dark:bg-primary-950/40 dark:text-primary-400">
                {user?.name ? user.name[0].toUpperCase() : 'U'}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">{user?.name}</p>
              <span className="inline-flex items-center text-[10px] font-semibold px-1.5 py-0.2 bg-gray-200 dark:bg-gray-800 text-gray-650 dark:text-gray-450 rounded mt-0.5">
                {user?.role}
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        
        {/* Top Navbar */}
        <header className="flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200 dark:bg-[#0e1320] dark:border-gray-800">
          
          {/* Left: Mobile Menu Toggle */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-1.5 text-gray-500 rounded-lg lg:hidden hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <Menu size={20} />
            </button>
            <div className="hidden sm:block">
              <span className="text-xs font-medium text-gray-450 dark:text-gray-500 uppercase tracking-wider">Organization</span>
              <h2 className="text-sm font-bold text-gray-800 dark:text-white">
                {user?.organizationId?.name || 'Loading Organization...'}
              </h2>
            </div>
          </div>

          {/* Right: Actions (Theme switcher, Profile Dropdown) */}
          <div className="flex items-center gap-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 text-gray-500 rounded-xl hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 transition"
              aria-label="Toggle dark mode"
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-1.5 focus:outline-none"
              >
                {user?.avatar ? (
                  <img 
                    src={`${import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'}${user.avatar}`} 
                    alt="Avatar" 
                    className="w-8 h-8 rounded-full object-cover border border-gray-250 dark:border-gray-700" 
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-650 flex items-center justify-center font-bold text-sm dark:bg-primary-950/40 dark:text-primary-400">
                    {user?.name ? user.name[0].toUpperCase() : 'U'}
                  </div>
                )}
                <ChevronDown size={14} className="text-gray-400" />
              </button>

              {userDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setUserDropdownOpen(false)} />
                  <div className="absolute right-0 z-20 w-48 mt-2.5 origin-top-right bg-white rounded-xl shadow-xl border border-gray-200 dark:bg-[#151b2c] dark:border-gray-800 py-1.5 animate-in fade-in slide-in-from-top-2 duration-150">
                    <Link
                      to="/profile"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                    >
                      <User size={16} /> My Profile
                    </Link>
                    {user?.role === 'ADMIN' && (
                      <Link
                        to="/settings"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                      >
                        <Settings size={16} /> Org Settings
                      </Link>
                    )}
                    <hr className="my-1.5 border-gray-200 dark:border-gray-800" />
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        handleLogout();
                      }}
                      className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-650 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/20"
                    >
                      <LogOut size={16} /> Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Main Content Router Viewport */}
        <main className="flex-1 overflow-y-auto p-6 focus:outline-none">
          {children}
        </main>
      </div>

    </div>
  );
};

export default Layout;
