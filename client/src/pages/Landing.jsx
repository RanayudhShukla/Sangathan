import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Modal from '../components/Modal';
import { 
  ArrowRight, 
  FolderKanban, 
  Users, 
  CheckSquare, 
  Zap, 
  ShieldCheck, 
  Activity 
} from 'lucide-react';

const Landing = () => {
  const [modalContent, setModalContent] = useState(null); // 'terms' | 'privacy' | null

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-darkbg dark:text-gray-100 transition-colors">
      
      {/* Navbar */}
      <header className="border-b border-gray-200 dark:border-gray-800 glass fixed top-0 w-full z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center text-white font-bold text-lg shadow-md shadow-primary-500/20">
              S
            </div>
            <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-primary-600 to-indigo-600 bg-clip-text text-transparent dark:from-primary-400 dark:to-indigo-400">
              Sangathan
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link 
              to="/login" 
              className="text-sm font-semibold text-gray-650 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition"
            >
              Sign In
            </Link>
            <Link 
              to="/register" 
              className="inline-flex items-center justify-center px-4 py-2 text-sm font-bold text-white bg-primary-650 hover:bg-primary-600 dark:bg-primary-600 dark:hover:bg-primary-500 rounded-xl transition shadow-md shadow-primary-500/10"
            >
              Start Free
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary-900/10 via-transparent to-transparent -z-10" />
        <div className="max-w-5xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-50 border border-primary-200 text-primary-750 dark:bg-primary-950/20 dark:border-primary-900/50 dark:text-primary-400 text-xs font-semibold">
            <Zap size={14} /> Multi-Tenant Workspace Platform
          </div>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-none bg-gradient-to-br from-gray-900 to-gray-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent">
            Unite Your Team, Projects, <br className="hidden sm:inline" /> and Tasks in Real Time.
          </h1>
          <p className="text-lg text-gray-550 dark:text-gray-400 max-w-2xl mx-auto">
            Sangathan is the secure, multi-tenant collaboration engine built for modern product teams. Organize work, delegate responsibilities, and watch progress happen instantly.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              to="/register" 
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 text-base font-bold text-white bg-primary-650 hover:bg-primary-600 dark:bg-primary-600 dark:hover:bg-primary-500 rounded-xl transition shadow-lg shadow-primary-500/25"
            >
              Get Started for Free <ArrowRight size={18} />
            </Link>
            <Link 
              to="/login" 
              className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 text-base font-bold text-gray-700 bg-white border border-gray-250 hover:bg-gray-55 dark:bg-darkcard dark:text-gray-200 dark:border-gray-800 dark:hover:bg-gray-800 rounded-xl transition"
            >
              Sign In to Org
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="py-20 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white">
            Built for Scalable Operations
          </h2>
          <p className="text-gray-550 dark:text-gray-400 max-w-lg mx-auto">Everything you need to govern workspaces, delegate action items, and audit progress.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          
          <div className="p-6 bg-white dark:bg-darkcard border border-gray-150 dark:border-gray-800 rounded-2xl shadow-sm hover:shadow-md transition">
            <div className="w-10 h-10 rounded-lg bg-primary-50 dark:bg-primary-950/20 text-primary-650 dark:text-primary-400 flex items-center justify-center mb-4">
              <FolderKanban size={22} />
            </div>
            <h3 className="text-lg font-bold mb-2 text-gray-900 dark:text-white">Project Hierarchies</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Create, update, and manage core product roadmaps with detailed priorities, statuses, and assigned members.
            </p>
          </div>

          <div className="p-6 bg-white dark:bg-darkcard border border-gray-150 dark:border-gray-800 rounded-2xl shadow-sm hover:shadow-md transition">
            <div className="w-10 h-10 rounded-lg bg-primary-50 dark:bg-primary-950/20 text-primary-650 dark:text-primary-400 flex items-center justify-center mb-4">
              <CheckSquare size={22} />
            </div>
            <h3 className="text-lg font-bold mb-2 text-gray-900 dark:text-white">Granular Task Tracking</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Break projects down into distinct action items, upload attachment file specs, and assign due date milestones.
            </p>
          </div>

          <div className="p-6 bg-white dark:bg-darkcard border border-gray-150 dark:border-gray-800 rounded-2xl shadow-sm hover:shadow-md transition">
            <div className="w-10 h-10 rounded-lg bg-primary-50 dark:bg-primary-950/20 text-primary-650 dark:text-primary-400 flex items-center justify-center mb-4">
              <ShieldCheck size={22} />
            </div>
            <h3 className="text-lg font-bold mb-2 text-gray-900 dark:text-white">Tenant Data Isolation</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Strict database-level logical boundaries ensure that user accounts only read and write data owned by their tenant.
            </p>
          </div>

          <div className="p-6 bg-white dark:bg-darkcard border border-gray-150 dark:border-gray-800 rounded-2xl shadow-sm hover:shadow-md transition">
            <div className="w-10 h-10 rounded-lg bg-primary-50 dark:bg-primary-950/20 text-primary-650 dark:text-primary-400 flex items-center justify-center mb-4">
              <Users size={22} />
            </div>
            <h3 className="text-lg font-bold mb-2 text-gray-900 dark:text-white">Role-Based Workspaces</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Differentiate permissions between workspace Administrators (manage org settings, members, roadmaps) and Members.
            </p>
          </div>

          <div className="p-6 bg-white dark:bg-darkcard border border-gray-150 dark:border-gray-800 rounded-2xl shadow-sm hover:shadow-md transition">
            <div className="w-10 h-10 rounded-lg bg-primary-50 dark:bg-primary-950/20 text-primary-650 dark:text-primary-400 flex items-center justify-center mb-4">
              <Zap size={22} />
            </div>
            <h3 className="text-lg font-bold mb-2 text-gray-900 dark:text-white">Real-time Sockets</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              WebSocket events notify organization workspace streams instantly when projects or task allocations change.
            </p>
          </div>

          <div className="p-6 bg-white dark:bg-darkcard border border-gray-150 dark:border-gray-800 rounded-2xl shadow-sm hover:shadow-md transition">
            <div className="w-10 h-10 rounded-lg bg-primary-50 dark:bg-primary-950/20 text-primary-650 dark:text-primary-400 flex items-center justify-center mb-4">
              <Activity size={22} />
            </div>
            <h3 className="text-lg font-bold mb-2 text-gray-900 dark:text-white">Audit Logging</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Automatic immutable logging tracks important workspace mutations to ensure accountability.
            </p>
          </div>

        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-gray-800 py-10 px-6 text-center text-sm text-gray-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="© 2026 Sangathan SaaS. All rights reserved.">© 2026 Sangathan SaaS. All rights reserved.</p>
          <div className="flex gap-4">
            <button 
              onClick={() => setModalContent('privacy')} 
              className="hover:underline focus:outline-none text-gray-400 hover:text-gray-200 text-xs font-semibold"
            >
              Privacy Policy
            </button>
            <button 
              onClick={() => setModalContent('terms')} 
              className="hover:underline focus:outline-none text-gray-400 hover:text-gray-200 text-xs font-semibold"
            >
              Terms of Service
            </button>
          </div>
        </div>
      </footer>

      {/* Terms & Privacy Popup Modal */}
      <Modal
        isOpen={modalContent !== null}
        onClose={() => setModalContent(null)}
        title={modalContent === 'terms' ? 'Terms of Service' : 'Privacy Policy'}
      >
        {modalContent === 'terms' ? (
          <div className="space-y-4 text-xs text-gray-650 dark:text-gray-300 leading-relaxed">
            <h4 className="font-bold text-sm text-gray-900 dark:text-white">1. Acceptance of Terms</h4>
            <p>By registering or using the Sangathan workspace platforms, you agree to these Terms of Service. If you are creating a workspace on behalf of an organization, you represent that you have authority to bind that organization.</p>
            
            <h4 className="font-bold text-sm text-gray-900 dark:text-white">2. User Account Roles</h4>
            <p>Workspaces feature Administrator (ADMIN) and Member (MEMBER) permissions. Administrators have full privilege to invite users, delegate roadmaps, and alter organization settings. Members are authorized to create and manage operational tasks.</p>

            <h4 className="font-bold text-sm text-gray-900 dark:text-white">3. Tenant Data Boundaries</h4>
            <p>Sangathan guarantees logical database data isolation. You must not attempt to access, modify, or inspect data belonging to other workspaces or tenants. Any cross-tenant penetration attempt will result in immediate termination.</p>

            <h4 className="font-bold text-sm text-gray-900 dark:text-white">4. File Uploads</h4>
            <p>Any file attachments or avatar images uploaded must not exceed 5MB in size and must belong to permitted document types. Sangathan reserves the right to clean up storage files.</p>
          </div>
        ) : (
          <div className="space-y-4 text-xs text-gray-650 dark:text-gray-300 leading-relaxed">
            <h4 className="font-bold text-sm text-gray-900 dark:text-white">1. Data Collection</h4>
            <p>We collect name, email, encrypted passwords, file attachments, and workspace activities. These records are strictly restricted to support project collaboration and team auditing.</p>
            
            <h4 className="font-bold text-sm text-gray-900 dark:text-white">2. Multi-Tenant Isolation</h4>
            <p>Your workspace data (projects, tasks, audit history) is strictly isolated using query-scoping tags. We never share or leak documents or activity records across tenant boundaries.</p>

            <h4 className="font-bold text-sm text-gray-900 dark:text-white">3. Security Practices</h4>
            <p>Passwords are stored encrypted using bcrypt. Access tokens are validated with JWT. Sockets are isolated inside organization-private rooms. We use rate limiting to protect auth endpoints.</p>

            <h4 className="font-bold text-sm text-gray-900 dark:text-white">4. Cookies and Sessions</h4>
            <p>We use local storage elements to cache active access and refresh token keys, enabling automated token rotation and seamless logins.</p>
          </div>
        )}
      </Modal>

    </div>
  );
};

export default Landing;
