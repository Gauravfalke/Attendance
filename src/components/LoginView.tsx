import React, { useState } from 'react';
import { User, Role } from '../types';
import { INITIAL_USERS } from '../data';
import { LogIn, Shield, Users, Lock, Eye, EyeOff, Sparkles, Briefcase, User as UserIcon, ChevronDown, ChevronUp, HelpCircle, Info } from 'lucide-react';
import { motion } from 'motion/react';
import BradysLogo from './BradysLogo';

interface LoginViewProps {
  onLoginSuccess: (user: User) => void;
  users: User[];
}

export default function LoginView({ onLoginSuccess, users }: LoginViewProps) {
  const [selectedRole, setSelectedRole] = useState<Role>('employee');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [showHelp, setShowHelp] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError('Please fill in all fields.');
      return;
    }

    // Find the user
    const matchedUser = users.find(
      (u) => 
        u.id.toLowerCase() === username.trim().toLowerCase() && 
        u.password === password
    );

    if (!matchedUser) {
      setError('Invalid Employee ID or Password.');
      return;
    }

    if (matchedUser.role !== selectedRole) {
      setError(`This ID does not have ${selectedRole} permissions.`);
      return;
    }

    onLoginSuccess(matchedUser);
  };

  const handleQuickFill = (userId: string, pass: string, role: Role) => {
    setSelectedRole(role);
    setUsername(userId);
    setPassword(pass);
    setError('');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Branding header */}
        <div className="flex flex-col items-center justify-center gap-2">
          <BradysLogo height={65} className="mb-1" />
          <div className="text-center">
            <h1 className="text-lg font-extrabold tracking-tight text-slate-700 uppercase text-[11px]" id="login-app-title">
              Online Attendance Portal
            </h1>
          </div>
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mt-8 sm:mx-auto sm:w-full sm:max-w-md"
      >
        <div className="bg-white py-8 px-4 shadow-xl shadow-slate-100 rounded-2xl border border-slate-100 sm:px-10">
          
          {/* Role selection tabs */}
          <div className="flex bg-slate-100 p-1.5 rounded-xl mb-6">
            <button
              id="role-tab-employee"
              type="button"
              onClick={() => {
                setSelectedRole('employee');
                setUsername('');
                setPassword('');
                setError('');
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                selectedRole === 'employee'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="h-4 w-4" />
              Employee Login
            </button>
            <button
              id="role-tab-admin"
              type="button"
              onClick={() => {
                setSelectedRole('admin');
                setUsername('');
                setPassword('');
                setError('');
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                selectedRole === 'admin'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Shield className="h-4 w-4" />
              Admin Portal
            </button>
          </div>

          <form className="space-y-5" onSubmit={handleLogin}>
            {error && (
              <div id="login-error-msg" className="bg-rose-50 text-rose-600 px-4 py-3 rounded-xl text-xs font-medium border border-rose-100 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse"></span>
                {error}
              </div>
            )}

            <div>
              <label htmlFor="login-username-input" className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                {selectedRole === 'admin' ? 'Admin Username' : 'Employee ID'}
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <UserIcon className="h-4 w-4" />
                </div>
                <input
                  id="login-username-input"
                  type="text"
                  required
                  autoComplete="username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  placeholder={selectedRole === 'admin' ? 'e.g. admin' : 'e.g. EMP001'}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm placeholder-slate-400 transition-all text-slate-800"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password-input" className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Password
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  id="login-password-input"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm placeholder-slate-400 transition-all text-slate-800"
                />
                <button
                  id="toggle-password-visibility"
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                id="login-submit-button"
                type="submit"
                className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 cursor-pointer transition-colors"
              >
                <LogIn className="h-4 w-4" />
                Sign In to Work
              </button>
            </div>
          </form>

          {/* Collapsible Secure Portal Access Helper */}
          <div className="mt-8 pt-5 border-t border-slate-100">
            <button
              id="toggle-portal-help-button"
              type="button"
              onClick={() => setShowHelp(!showHelp)}
              className="w-full flex items-center justify-between text-xs text-slate-400 hover:text-indigo-600 font-semibold cursor-pointer transition-colors"
            >
              <span className="flex items-center gap-1.5">
                <HelpCircle className="h-3.5 w-3.5" />
                Secure Portal Access Info
              </span>
              {showHelp ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>

            {showHelp && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-3.5 p-3.5 rounded-xl bg-slate-50/70 border border-slate-150 text-[11px] text-slate-500 space-y-2.5"
              >
                <div className="flex gap-2 items-start text-slate-500">
                  <Info className="h-3.5 w-3.5 text-indigo-500 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    This private system is restricted to authorized personnel. For evaluation and cross-device testing, you can toggle the role tabs above and auto-fill credentials:
                  </p>
                </div>
                
                <div className="pt-2.5 border-t border-slate-200/50">
                  <p className="font-bold text-slate-600 uppercase text-[9px] tracking-wider mb-2">Authorized Staff Credentials</p>
                  {selectedRole === 'employee' ? (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        id="quick-fill-emp1"
                        type="button"
                        onClick={() => handleQuickFill('EMP001', 'emp123', 'employee')}
                        className="text-left p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-indigo-50/50 hover:border-indigo-200 transition-all text-xs cursor-pointer group"
                      >
                        <p className="font-bold text-slate-700 group-hover:text-indigo-700">Sarah Jenkins</p>
                        <p className="text-[9px] text-slate-400 font-mono mt-0.5">EMP001 · Pass: emp123</p>
                      </button>
                      <button
                        id="quick-fill-emp2"
                        type="button"
                        onClick={() => handleQuickFill('EMP002', 'emp123', 'employee')}
                        className="text-left p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-indigo-50/50 hover:border-indigo-200 transition-all text-xs cursor-pointer group"
                      >
                        <p className="font-bold text-slate-700 group-hover:text-indigo-700">Michael Chen</p>
                        <p className="text-[9px] text-slate-400 font-mono mt-0.5">EMP002 · Pass: emp123</p>
                      </button>
                    </div>
                  ) : (
                    <button
                      id="quick-fill-admin"
                      type="button"
                      onClick={() => handleQuickFill('admin', 'admin123', 'admin')}
                      className="w-full text-left p-2.5 rounded-xl border border-amber-200 bg-amber-50/30 hover:bg-amber-50/80 transition-all text-xs cursor-pointer flex items-center justify-between"
                    >
                      <div>
                        <p className="font-bold text-amber-900">System Administrator</p>
                        <p className="text-[9px] text-amber-700 font-mono mt-0.5">User: admin · Pass: admin123</p>
                      </div>
                      <Shield className="h-4 w-4 text-amber-500" />
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
