import React, { useState } from 'react';
import { User, AttendanceRecord, AttendanceStatus, AttendanceStats, Holiday } from '../types';
import { INITIAL_USERS, calculateHours } from '../data';
import { 
  Users, CheckCircle2, XCircle, Clock, AlertCircle, Search, Calendar, 
  UserCheck, LogOut, Check, X, Shield, Filter, BarChart3, ChevronDown, RefreshCw, MessageSquare,
  Edit2, Trash2, Plus, CalendarDays, Database, Server, Terminal, Copy, Code
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import BradysLogo from './BradysLogo';

interface AdminDashboardProps {
  currentUser: User;
  onLogout: () => void;
  attendanceRecords: AttendanceRecord[];
  onApproveRecord: (id: string, adminComment: string) => void;
  onRejectRecord: (id: string, adminComment: string) => void;
  onUpdateRecord: (record: AttendanceRecord) => void;
  users: User[];
  onAddUser: (user: User) => void;
  onUpdateUser: (user: User) => void;
  onDeleteUser: (userId: string) => void;
  holidays: Holiday[];
  onAddHoliday: (holiday: Holiday) => void;
  onDeleteHoliday: (holidayId: string) => void;
  onClearAllAttendance?: () => void;
  onClearAllEmployees?: () => void;
}

export default function AdminDashboard({
  currentUser,
  onLogout,
  attendanceRecords,
  onApproveRecord,
  onRejectRecord,
  onUpdateRecord,
  users,
  onAddUser,
  onUpdateUser,
  onDeleteUser,
  holidays,
  onAddHoliday,
  onDeleteHoliday,
  onClearAllAttendance,
  onClearAllEmployees
}: AdminDashboardProps) {

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState<AttendanceStatus | 'all'>('all');
  const [selectedDate, setSelectedDate] = useState('');

  // Comment state for each pending item (key: record.id)
  const [adminComments, setAdminComments] = useState<{ [id: string]: string }>({});

  // Employee creation form state
  const [newEmpId, setNewEmpId] = useState('');
  const [newEmpName, setNewEmpName] = useState('');
  const [newEmpEmail, setNewEmpEmail] = useState('');
  const [newEmpPassword, setNewEmpPassword] = useState('');
  const [newEmpMobile, setNewEmpMobile] = useState('');
  const [newEmpDept, setNewEmpDept] = useState('Engineering');
  const [newEmpCustomDept, setNewEmpCustomDept] = useState('');
  const [newEmpRole, setNewEmpRole] = useState<'employee' | 'admin'>('employee');
  const [registerSuccessMsg, setRegisterSuccessMsg] = useState('');
  const [registerErrorMsg, setRegisterErrorMsg] = useState('');

  // Toggle for directory drawer or section
  const [showDirectory, setShowDirectory] = useState(false);

  // States for editing a registered user
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [editMobile, setEditMobile] = useState('');
  const [editDept, setEditDept] = useState('');
  const [editRole, setEditRole] = useState<'employee' | 'admin'>('employee');

  // Attendance Record edit state
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
  const [editRecordStatus, setEditRecordStatus] = useState<AttendanceStatus>('pending');
  const [editRecordComment, setEditRecordComment] = useState('');
  const [editRecordAttendanceType, setEditRecordAttendanceType] = useState<'Present' | 'PL' | 'CL' | 'C-OFF' | 'TRAVALING'>('Present');
  const [editClockIn, setEditClockIn] = useState('');
  const [editClockOut, setEditClockOut] = useState('');
  const [editSiteName, setEditSiteName] = useState('');

  const handleStartEditRecord = (record: AttendanceRecord) => {
    setEditingRecordId(record.id);
    setEditRecordStatus(record.status);
    setEditRecordComment(record.adminComment || '');
    setEditRecordAttendanceType(record.attendanceType || 'Present');
    setEditClockIn(record.clockIn);
    setEditClockOut(record.clockOut);
    setEditSiteName(record.siteName);
  };

  const handleSaveRecordEdit = (record: AttendanceRecord) => {
    // calculate hours worked if clocks changed
    let hours = record.hoursWorked;
    if (editClockIn && editClockOut) {
      hours = calculateHours(editClockIn, editClockOut);
    }

    onUpdateRecord({
      ...record,
      status: editRecordStatus,
      adminComment: editRecordComment,
      attendanceType: editRecordAttendanceType,
      clockIn: editClockIn,
      clockOut: editClockOut,
      siteName: editSiteName,
      hoursWorked: hours
    });

    setEditingRecordId(null);
  };

  // Holiday form state
  const [newHolidayName, setNewHolidayName] = useState('');
  const [newHolidayDate, setNewHolidayDate] = useState('');

  const handleAddHolidaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHolidayName.trim() || !newHolidayDate) return;
    
    // Check if duplicate date
    if (holidays.some(h => h.date === newHolidayDate)) {
      alert(`A holiday on ${newHolidayDate} already exists!`);
      return;
    }

    onAddHoliday({
      id: 'hol_' + Date.now(),
      name: newHolidayName.trim(),
      date: newHolidayDate
    });

    setNewHolidayName('');
    setNewHolidayDate('');
  };

  // Danger Zone Data Reset State
  const [confirmClearAttendance, setConfirmClearAttendance] = useState(false);
  const [confirmClearEmployees, setConfirmClearEmployees] = useState(false);
  const [dangerSuccessMsg, setDangerSuccessMsg] = useState('');

  const handleClearAttendanceConfirm = () => {
    if (onClearAllAttendance) {
      onClearAllAttendance();
      setDangerSuccessMsg('All attendance logs have been completely cleared.');
      setConfirmClearAttendance(false);
      setTimeout(() => setDangerSuccessMsg(''), 3000);
    }
  };

  const handleClearEmployeesConfirm = () => {
    if (onClearAllEmployees) {
      onClearAllEmployees();
      setDangerSuccessMsg('All employee records have been cleared (except yours).');
      setConfirmClearEmployees(false);
      setTimeout(() => setDangerSuccessMsg(''), 3000);
    }
  };

  // Real-time Server Database Console states
  const [rawServerData, setRawServerData] = useState<any>(null);
  const [isFetchingServerData, setIsFetchingServerData] = useState(false);
  const [serverDataError, setServerDataError] = useState('');
  const [showServerConsole, setShowServerConsole] = useState(false);
  const [serverSearchTerm, setServerSearchTerm] = useState('');
  const [copiedData, setCopiedData] = useState(false);

  const fetchRawServerData = () => {
    setIsFetchingServerData(true);
    setServerDataError('');
    fetch('/api/raw-data')
      .then((res) => {
        if (!res.ok) throw new Error('HTTP error ' + res.status);
        return res.json();
      })
      .then((data) => {
        setRawServerData(data);
      })
      .catch((err: any) => {
        console.error('Failed to fetch raw server data:', err);
        setServerDataError(err.message || 'Server offline or unreachable');
      })
      .finally(() => {
        setIsFetchingServerData(false);
      });
  };

  React.useEffect(() => {
    if (showServerConsole) {
      fetchRawServerData();
    }
  }, [showServerConsole]);

  const handleCopyServerData = () => {
    if (!rawServerData) return;
    navigator.clipboard.writeText(JSON.stringify(rawServerData, null, 2))
      .then(() => {
        setCopiedData(true);
        setTimeout(() => setCopiedData(false), 2000);
      });
  };

  // Get list of unique departments from dynamic users list
  const departments = Array.from(new Set(users.map(u => u.department).filter(Boolean))) as string[];

  // Calculate Metrics
  const todayStr = new Date().toISOString().split('T')[0];
  const pendingRecords = attendanceRecords.filter(r => r.status === 'pending');
  const approvedRecords = attendanceRecords.filter(r => r.status === 'approved');
  
  const presentTodayCount = Array.from(new Set(
    attendanceRecords
      .filter(r => r.date === todayStr && r.status === 'approved')
      .map(r => r.employeeId)
  )).length;

  const totalEmployeeCount = users.filter(u => u.role === 'employee').length;

  const totalApprovedHours = approvedRecords.reduce((acc, r) => acc + (r.hoursWorked || 0), 0);
  const averageHours = approvedRecords.length > 0 
    ? Math.round((totalApprovedHours / approvedRecords.length) * 100) / 100 
    : 0;

  // Filter master ledger records
  const filteredRecords = attendanceRecords.filter(record => {
    const matchesSearch = 
      record.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.employeeId.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesDept = selectedDept === 'all' || record.department === selectedDept;
    
    const matchesStatus = selectedStatus === 'all' || record.status === selectedStatus;
    
    const matchesDate = !selectedDate || record.date === selectedDate;

    return matchesSearch && matchesDept && matchesStatus && matchesDate;
  }).sort((a, b) => b.date.localeCompare(a.date));

  // Handle comment input changes
  const handleCommentChange = (recordId: string, text: string) => {
    setAdminComments(prev => ({
      ...prev,
      [recordId]: text
    }));
  };

  // Create new Employee or Admin login credentials
  const handleCreateEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterErrorMsg('');
    setRegisterSuccessMsg('');

    const trimmedId = newEmpId.trim().toUpperCase();
    const trimmedName = newEmpName.trim();
    const trimmedEmail = newEmpEmail.trim();
    const trimmedPassword = newEmpPassword.trim();

    if (!trimmedId || !trimmedName || !trimmedEmail || !trimmedPassword) {
      setRegisterErrorMsg('Please fill in all fields.');
      return;
    }

    // Validation: Avoid creating duplicate IDs
    const userExists = users.some(u => u.id.toUpperCase() === trimmedId);
    if (userExists) {
      setRegisterErrorMsg(`ID "${trimmedId}" is already registered. Please choose another unique ID.`);
      return;
    }

    const dept = newEmpDept === 'Other' ? (newEmpCustomDept.trim() || 'Staff') : newEmpDept;
    
    // DiceBear beautiful vector dynamic avatar
    const randomSeed = encodeURIComponent(trimmedName || trimmedId);
    const avatarUrl = `https://api.dicebear.com/7.x/adventurer/svg?seed=${randomSeed}`;

    const newUser: User = {
      id: trimmedId,
      name: trimmedName,
      email: trimmedEmail,
      role: newEmpRole,
      password: trimmedPassword,
      department: newEmpRole === 'admin' ? undefined : dept,
      avatar: avatarUrl,
      mobile: newEmpMobile.trim() || undefined
    };

    onAddUser(newUser);

    // Reset Form
    setNewEmpId('');
    setNewEmpName('');
    setNewEmpEmail('');
    setNewEmpPassword('');
    setNewEmpMobile('');
    setNewEmpCustomDept('');
    setNewEmpRole('employee');

    setRegisterSuccessMsg(`Successfully created ${newEmpRole} account for ${trimmedName} (${trimmedId})!`);
  };

  // Helper functions for user updates & deletions
  const startEditingUser = (u: User) => {
    setEditingUserId(u.id);
    setEditName(u.name);
    setEditEmail(u.email);
    setEditPassword(u.password);
    setEditMobile(u.mobile || '');
    setEditDept(u.department || 'Engineering');
    setEditRole(u.role);
  };

  const handleSaveUserEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUserId) return;
    
    const originalUser = users.find(u => u.id === editingUserId);
    if (!originalUser) return;

    const updatedUser: User = {
      ...originalUser,
      name: editName.trim(),
      email: editEmail.trim(),
      password: editPassword.trim(),
      role: editRole,
      department: editRole === 'admin' ? undefined : editDept,
      mobile: editMobile.trim() || undefined
    };

    onUpdateUser(updatedUser);
    setEditingUserId(null);
  };

  const handleDeleteUserClick = (userId: string) => {
    if (userId === currentUser.id) {
      alert("You cannot delete your own admin account while logged in.");
      return;
    }
    if (window.confirm(`Are you sure you want to delete the user "${userId}"?`)) {
      onDeleteUser(userId);
    }
  };

  // Group approved hours by department for visual SVG chart
  const deptHoursData = departments.map(dept => {
    const deptLogs = approvedRecords.filter(r => r.department === dept);
    const totalHours = deptLogs.reduce((acc, r) => acc + (r.hoursWorked || 0), 0);
    const avg = deptLogs.length > 0 ? Math.round((totalHours / deptLogs.length) * 10) / 10 : 0;
    return { name: dept || 'Staff', hours: avg, count: deptLogs.length };
  });

  // Department color map
  const getDeptColor = (dept: string) => {
    if (dept.includes('Engineering')) return 'bg-indigo-600 text-indigo-100';
    if (dept.includes('Product')) return 'bg-sky-600 text-sky-100';
    if (dept.includes('Design')) return 'bg-purple-600 text-purple-100';
    return 'bg-emerald-600 text-emerald-100';
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white border-b border-slate-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <BradysLogo height={38} showSlogan={false} className="opacity-95" />
            <div className="h-8 w-px bg-slate-200 hidden xs:block"></div>
            <div className="hidden xs:block">
              <p className="text-[10px] text-slate-400 font-bold tracking-wider uppercase">Portal Access</p>
              <h2 className="text-xs font-extrabold text-slate-600 uppercase tracking-tight">Admin Control Center</h2>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-3 text-right">
              <div>
                <p className="text-xs font-bold text-slate-900">{currentUser.name}</p>
                <p className="text-[10px] text-slate-400 font-medium font-mono">Operations Supervisor</p>
              </div>
              <img 
                src={currentUser.avatar} 
                alt={currentUser.name} 
                className="h-9 w-9 rounded-full ring-2 ring-amber-500/20"
                referrerPolicy="no-referrer"
              />
            </div>
            <button
              id="admin-logout-button"
              onClick={onLogout}
              className="flex items-center justify-center gap-1.5 px-3 py-1.5 border border-slate-200 hover:border-rose-200 text-xs font-semibold text-slate-600 hover:text-rose-600 rounded-lg bg-white cursor-pointer transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* KPI Metrics strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Active Employees</p>
              <h3 className="text-2xl font-black text-slate-900 mt-0.5">{totalEmployeeCount}</h3>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Present Today</p>
              <h3 className="text-2xl font-black text-slate-900 mt-0.5">{presentTodayCount}</h3>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 relative overflow-hidden">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
              <AlertCircle className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Pending Approvals</p>
              <h3 className="text-2xl font-black text-slate-900 mt-0.5 flex items-center gap-1.5">
                {pendingRecords.length}
                {pendingRecords.length > 0 && (
                  <span className="h-2 w-2 rounded-full bg-amber-500 animate-ping"></span>
                )}
              </h3>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-sky-50 text-sky-600 rounded-xl">
              <Clock className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Average Hours/Log</p>
              <h3 className="text-2xl font-black text-slate-900 mt-0.5">{averageHours}h</h3>
            </div>
          </div>
        </div>

        {/* Pending Approvals Section */}
        <section className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <AlertCircle className="h-4.5 w-4.5 text-amber-500 animate-pulse" />
              Pending Attendance Requests ({pendingRecords.length})
            </h2>
            <span className="text-xs text-slate-400 font-medium font-mono">Needs Approval</span>
          </div>

          {pendingRecords.length === 0 ? (
            <div className="h-32 bg-slate-50/50 rounded-xl border border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400">
              <CheckCircle2 className="h-8 w-8 text-emerald-500 mb-1" />
              <p className="text-xs font-bold text-slate-700">All attendance requests caught up!</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Employees will submit entries via their portal.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence>
                {pendingRecords.map((record) => (
                  <motion.div
                    key={record.id}
                    layoutId={`card-${record.id}`}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="p-5 rounded-xl border border-slate-100 bg-slate-50/30 shadow-sm flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider ${getDeptColor(record.department)}`}>
                            {record.department}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 text-[9px] font-bold uppercase border border-slate-300">
                            📍 {record.siteName}
                          </span>
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase border ${
                            (record.attendanceType || 'Present') === 'Present'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : (record.attendanceType || 'Present') === 'PL'
                              ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
                              : (record.attendanceType || 'Present') === 'CL'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : (record.attendanceType || 'Present') === 'C-OFF'
                              ? 'bg-purple-50 text-purple-800 border-purple-200'
                              : 'bg-blue-50 text-blue-800 border-blue-200'
                          }`}>
                            {record.attendanceType || 'Present'}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">{record.id}</span>
                      </div>

                      <div>
                        <h4 className="text-xs font-bold text-slate-900">{record.employeeName}</h4>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">{record.employeeId}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-2 bg-white p-2 rounded-lg border border-slate-100 text-[11px]">
                        <div>
                          <p className="text-slate-400 font-medium">Date</p>
                          <p className="font-bold text-slate-800">{record.date}</p>
                        </div>
                        <div>
                          <p className="text-slate-400 font-medium">Duration</p>
                          <p className="font-bold text-indigo-600 font-mono">{record.hoursWorked} hours</p>
                        </div>
                        <div className="col-span-2 pt-1 border-t border-slate-50 flex justify-between">
                          <span>Clock-In: <strong className="text-slate-800">{record.clockIn}</strong></span>
                          <span>Clock-Out: <strong className="text-slate-800">{record.clockOut}</strong></span>
                        </div>
                      </div>

                      <div>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wide mb-1">Employee Note</p>
                        <p className="text-xs bg-white p-2.5 rounded-lg border border-slate-100 text-slate-600 italic">
                          "{record.notes}"
                        </p>
                      </div>

                      {/* Comment Input */}
                      <div>
                        <label htmlFor={`comment-input-${record.id}`} className="block text-[9px] font-bold text-slate-400 uppercase tracking-wide mb-1 flex items-center gap-1">
                          <MessageSquare className="h-2.5 w-2.5" />
                          Supervisor Comment (Optional)
                        </label>
                        <input
                          id={`comment-input-${record.id}`}
                          type="text"
                          placeholder="e.g. Approved, great coverage."
                          value={adminComments[record.id] || ''}
                          onChange={(e) => handleCommentChange(record.id, e.target.value)}
                          className="block w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-700 placeholder-slate-400"
                        />
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2">
                      <button
                        id={`reject-button-${record.id}`}
                        onClick={() => onRejectRecord(record.id, adminComments[record.id] || 'Rejected.')}
                        className="flex items-center justify-center gap-1 px-3 py-2 border border-rose-200 hover:bg-rose-50 text-xs font-semibold text-rose-600 rounded-lg cursor-pointer transition-colors"
                      >
                        <X className="h-3.5 w-3.5" />
                        Reject
                      </button>
                      <button
                        id={`approve-button-${record.id}`}
                        onClick={() => onApproveRecord(record.id, adminComments[record.id] || 'Approved.')}
                        className="flex items-center justify-center gap-1 px-3 py-2 border border-transparent bg-indigo-600 hover:bg-indigo-700 text-xs font-semibold text-white rounded-lg cursor-pointer transition-colors shadow-sm"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Approve
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </section>

        {/* Master Ledger and Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Master Ledger Table */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-4 flex flex-col">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Users className="h-4.5 w-4.5 text-indigo-600" />
                Company Attendance Ledger
              </h2>
              <span className="text-xs bg-slate-100 text-slate-600 font-semibold px-2.5 py-1 rounded-full">
                {filteredRecords.length} logs found
              </span>
            </div>

            {/* Filter controls */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
              
              {/* Search */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
                  <Search className="h-3.5 w-3.5" />
                </div>
                <input
                  id="admin-search-input"
                  type="text"
                  placeholder="Search name/ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="block w-full pl-8 pr-2 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-700"
                />
              </div>

              {/* Department */}
              <select
                id="admin-dept-filter"
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="px-2 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-600 font-medium"
              >
                <option value="all">All Departments</option>
                {departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>

              {/* Status */}
              <select
                id="admin-status-filter"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as AttendanceStatus | 'all')}
                className="px-2 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-600 font-medium"
              >
                <option value="all">All Statuses</option>
                <option value="approved">Approved</option>
                <option value="pending">Pending</option>
                <option value="rejected">Rejected</option>
              </select>

              {/* Date Filter */}
              <input
                id="admin-date-filter"
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-2 py-1 border border-slate-200 rounded-lg text-xs bg-white text-slate-600 font-semibold"
              />

            </div>

            {/* Results table */}
            <div className="overflow-x-auto border border-slate-100 rounded-xl">
              <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
                <thead className="bg-slate-50 font-semibold text-slate-500 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Employee</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Hours</th>
                    <th className="px-4 py-3">Location/Site</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Actions/Comments</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700 bg-white">
                  {filteredRecords.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-slate-400 font-medium">
                        No attendance records match current filters.
                      </td>
                    </tr>
                  ) : (
                    filteredRecords.map(record => (
                      <tr key={record.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-4 py-3 flex items-center gap-2">
                          <span className={`h-2 w-2 rounded-full ${
                            record.status === 'approved' ? 'bg-emerald-500' : record.status === 'rejected' ? 'bg-rose-500' : 'bg-amber-500'
                          }`}></span>
                          <div>
                            <p className="font-bold text-slate-900">{record.employeeName}</p>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span className="text-[10px] text-slate-400 font-mono">{record.employeeId}</span>
                              {editingRecordId === record.id ? (
                                <select
                                  value={editRecordAttendanceType}
                                  onChange={(e) => setEditRecordAttendanceType(e.target.value as any)}
                                  className="block px-1 py-0.5 border border-slate-200 rounded text-[9px] font-semibold text-slate-700 bg-white"
                                >
                                  <option value="Present">Present</option>
                                  <option value="PL">PL</option>
                                  <option value="CL">CL</option>
                                  <option value="C-OFF">C-OFF</option>
                                  <option value="TRAVALING">TRAVALING</option>
                                </select>
                              ) : (
                                <span className={`px-1 rounded text-[8px] font-extrabold uppercase border ${
                                  (record.attendanceType || 'Present') === 'Present'
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                    : (record.attendanceType || 'Present') === 'PL'
                                    ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
                                    : (record.attendanceType || 'Present') === 'CL'
                                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                                    : (record.attendanceType || 'Present') === 'C-OFF'
                                    ? 'bg-purple-50 text-purple-800 border-purple-200'
                                    : 'bg-blue-50 text-blue-800 border-blue-200'
                                }`}>
                                  {record.attendanceType || 'Present'}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-medium font-mono">{record.date}</td>
                        <td className="px-4 py-3 font-medium text-indigo-600 font-mono">
                          {editingRecordId === record.id ? (
                            <div className="flex flex-col gap-1">
                              <input
                                type="text"
                                placeholder="In (09:00)"
                                value={editClockIn}
                                onChange={(e) => setEditClockIn(e.target.value)}
                                className="px-1 py-0.5 border border-slate-200 rounded text-[9px] font-mono w-16"
                              />
                              <input
                                type="text"
                                placeholder="Out (17:00)"
                                value={editClockOut}
                                onChange={(e) => setEditClockOut(e.target.value)}
                                className="px-1 py-0.5 border border-slate-200 rounded text-[9px] font-mono w-16"
                              />
                            </div>
                          ) : (
                            <>
                              {record.hoursWorked}h
                              <span className="block text-[10px] text-slate-400">
                                {record.clockIn} - {record.clockOut}
                              </span>
                            </>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {editingRecordId === record.id ? (
                            <select
                              value={editSiteName}
                              onChange={(e) => setEditSiteName(e.target.value)}
                              className="px-1 py-0.5 border border-slate-200 rounded text-[9px] font-semibold text-slate-700 bg-white"
                            >
                              <option value="Main Headquarters">Main Headquarters</option>
                              <option value="Secondary Office">Secondary Office</option>
                              <option value="Remote">Remote</option>
                            </select>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold border border-slate-200">
                              📍 {record.siteName}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {editingRecordId === record.id ? (
                            <select
                              value={editRecordStatus}
                              onChange={(e) => setEditRecordStatus(e.target.value as AttendanceStatus)}
                              className="px-1 py-0.5 border border-slate-200 rounded text-[9px] font-bold text-slate-700 bg-white"
                            >
                              <option value="approved">Approved</option>
                              <option value="pending">Pending</option>
                              <option value="rejected">Rejected</option>
                            </select>
                          ) : (
                            <span className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wide ${
                              record.status === 'approved' 
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                : record.status === 'rejected'
                                ? 'bg-rose-50 text-rose-700 border border-rose-100'
                                : 'bg-amber-50 text-amber-700 border border-amber-100'
                            }`}>
                              {record.status}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {editingRecordId === record.id ? (
                            <div className="flex flex-col gap-1.5">
                              <input
                                type="text"
                                placeholder="Admin comment"
                                value={editRecordComment}
                                onChange={(e) => setEditRecordComment(e.target.value)}
                                className="px-1.5 py-0.5 border border-slate-200 rounded text-[10px] w-full max-w-[120px]"
                              />
                              <div className="flex gap-1">
                                <button
                                  onClick={() => handleSaveRecordEdit(record)}
                                  className="px-1.5 py-0.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-[9px] font-bold cursor-pointer"
                                >
                                  Save
                                </button>
                                <button
                                  onClick={() => setEditingRecordId(null)}
                                  className="px-1.5 py-0.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded text-[9px] font-bold cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between gap-2 max-w-[220px]">
                              <div className="truncate flex-grow flex items-center gap-1.5">
                                <div className="flex gap-0.5 border border-slate-100 p-0.5 rounded-lg bg-slate-50 shrink-0">
                                  <button
                                    id={`ledger-approve-${record.id}`}
                                    onClick={() => onApproveRecord(record.id, record.adminComment || 'Approved via ledger')}
                                    className={`p-1 rounded transition-colors cursor-pointer ${
                                      record.status === 'approved'
                                        ? 'bg-emerald-500 text-white shadow-sm'
                                        : 'text-slate-400 hover:text-emerald-600 hover:bg-emerald-50'
                                    }`}
                                    title="Approve"
                                  >
                                    <Check className="h-3 w-3" />
                                  </button>
                                  <button
                                    id={`ledger-reject-${record.id}`}
                                    onClick={() => onRejectRecord(record.id, record.adminComment || 'Rejected via ledger')}
                                    className={`p-1 rounded transition-colors cursor-pointer ${
                                      record.status === 'rejected'
                                        ? 'bg-rose-500 text-white shadow-sm'
                                        : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'
                                    }`}
                                    title="Reject"
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                </div>
                                <div className="truncate min-w-0">
                                  {record.status !== 'pending' ? (
                                    <p className="text-[10px] text-slate-500 italic truncate max-w-[90px] sm:max-w-[110px]" title={record.adminComment}>
                                      "{record.adminComment || (record.status === 'approved' ? 'Approved' : 'Rejected')}"
                                    </p>
                                  ) : (
                                    <span className="text-[9px] font-bold text-amber-500 animate-pulse uppercase tracking-wider">Pending</span>
                                  )}
                                </div>
                              </div>
                              <button
                                onClick={() => handleStartEditRecord(record)}
                                className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded cursor-pointer shrink-0"
                                title="Edit Status & Details"
                              >
                                <Edit2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Column 3: Stacked Analytics and Employee Registration Card */}
          <div className="space-y-6">

            {/* Analytics Visual Grid */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-6 flex flex-col justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2 mb-4">
                  <BarChart3 className="h-4.5 w-4.5 text-indigo-600" />
                  Department Hours (Avg)
                </h2>

                {/* Custom SVG Bar Chart */}
                <div className="space-y-4">
                  {deptHoursData.map(data => {
                    // Find relative percentage for chart length (max expected hours ~ 10)
                    const pct = Math.min((data.hours / 10) * 100, 100);
                    
                    return (
                      <div key={data.name} className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                          <span>{data.name}</span>
                          <span className="font-mono text-indigo-600">{data.hours} hours ({data.count} logs)</span>
                        </div>
                        
                        <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 0.8 }}
                            className="bg-indigo-600 h-full rounded-full"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Quick status breakdown */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs">
                <h4 className="font-bold text-slate-800 uppercase tracking-wide text-[10px] mb-2.5">Approval Ratio</h4>
                <div className="flex items-center gap-1 h-3 rounded-full overflow-hidden">
                  <div 
                    className="bg-emerald-500 h-full" 
                    style={{ width: `${(approvedRecords.length / Math.max(attendanceRecords.length, 1)) * 100}%` }}
                    title={`Approved: ${approvedRecords.length}`}
                  />
                  <div 
                    className="bg-amber-500 h-full" 
                    style={{ width: `${(pendingRecords.length / Math.max(attendanceRecords.length, 1)) * 100}%` }}
                    title={`Pending: ${pendingRecords.length}`}
                  />
                  <div 
                    className="bg-rose-500 h-full" 
                    style={{ width: `${(attendanceRecords.filter(r => r.status === 'rejected').length / Math.max(attendanceRecords.length, 1)) * 100}%` }}
                    title={`Rejected: ${attendanceRecords.filter(r => r.status === 'rejected').length}`}
                  />
                </div>
                
                <div className="grid grid-cols-3 gap-1 mt-4 text-[10px] text-slate-400 font-semibold uppercase tracking-wider text-center">
                  <div className="text-emerald-600">Approved ({approvedRecords.length})</div>
                  <div className="text-amber-600">Pending ({pendingRecords.length})</div>
                  <div className="text-rose-600">Rejected ({attendanceRecords.filter(r => r.status === 'rejected').length})</div>
                </div>
              </div>

            </div>

            {/* Holiday Management Card */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-4">
              <div>
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <CalendarDays className="h-4.5 w-4.5 text-indigo-600" />
                  Manage Holidays
                </h2>
                <p className="text-[11px] text-slate-400 mt-1">
                  Add holidays for the employee calendar and automatic C-OFF calculations.
                </p>
              </div>

              {/* Form to Add Holiday */}
              <form onSubmit={handleAddHolidaySubmit} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="holiday-name" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                      Holiday Name
                    </label>
                    <input
                      id="holiday-name"
                      type="text"
                      required
                      placeholder="e.g. Labor Day"
                      value={newHolidayName}
                      onChange={(e) => setNewHolidayName(e.target.value)}
                      className="block w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-indigo-500 text-xs font-semibold text-slate-700 transition-all placeholder-slate-400"
                    />
                  </div>
                  <div>
                    <label htmlFor="holiday-date" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                      Date
                    </label>
                    <input
                      id="holiday-date"
                      type="date"
                      required
                      value={newHolidayDate}
                      onChange={(e) => setNewHolidayDate(e.target.value)}
                      className="block w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-indigo-500 text-xs font-semibold text-slate-700 transition-all"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-md cursor-pointer transition-all mt-2 flex items-center justify-center gap-1.5 hover:scale-[1.02] active:scale-[0.98]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Holiday
                </button>
              </form>

              {/* List of Holidays */}
              <div className="pt-3 border-t border-slate-100">
                <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Registered Holidays ({holidays.length})
                </h3>
                
                {holidays.length === 0 ? (
                  <p className="text-[10px] text-slate-400 italic">No custom holidays added yet.</p>
                ) : (
                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    {holidays.map((h) => (
                      <div key={h.id} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100 text-xs">
                        <div className="overflow-hidden mr-2">
                          <p className="font-bold text-slate-800 truncate" title={h.name}>{h.name}</p>
                          <p className="text-[9px] text-slate-400 font-mono">{h.date}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteHoliday(h.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer flex-shrink-0"
                          title="Delete Holiday"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Create Credentials Form */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-4">
              <div>
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <Users className="h-4.5 w-4.5 text-indigo-600" />
                  Register Account
                </h2>
                <p className="text-[11px] text-slate-400 mt-1">
                  Create new Employee or Admin login credentials.
                </p>
              </div>

              {registerSuccessMsg && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold">
                  {registerSuccessMsg}
                </div>
              )}
              {registerErrorMsg && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-semibold flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse"></span>
                  {registerErrorMsg}
                </div>
              )}

              <form onSubmit={handleCreateEmployee} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                    Account Type / Role
                  </label>
                  <div className="flex bg-slate-100 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => {
                        setNewEmpRole('employee');
                        setRegisterErrorMsg('');
                        setRegisterSuccessMsg('');
                      }}
                      className={`flex-1 py-1.5 text-center text-xs font-bold rounded-lg transition-all cursor-pointer ${
                        newEmpRole === 'employee' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      Employee
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNewEmpRole('admin');
                        setRegisterErrorMsg('');
                        setRegisterSuccessMsg('');
                      }}
                      className={`flex-1 py-1.5 text-center text-xs font-bold rounded-lg transition-all cursor-pointer ${
                        newEmpRole === 'admin' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      Admin
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="new-emp-name" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="new-emp-name"
                    type="text"
                    required
                    placeholder="e.g. John Doe"
                    value={newEmpName}
                    onChange={(e) => setNewEmpName(e.target.value)}
                    className="block w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-indigo-500 text-xs font-semibold text-slate-700 transition-all placeholder-slate-400"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="new-emp-id" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                      {newEmpRole === 'admin' ? 'Admin Username' : 'Employee ID'}
                    </label>
                    <input
                      id="new-emp-id"
                      type="text"
                      required
                      placeholder={newEmpRole === 'admin' ? 'e.g. superuser' : 'e.g. EMP005'}
                      value={newEmpId}
                      onChange={(e) => setNewEmpId(e.target.value)}
                      className="block w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-indigo-500 text-xs font-semibold text-slate-700 transition-all placeholder-slate-400"
                    />
                  </div>
                  <div>
                    <label htmlFor="new-emp-password" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                      Password
                    </label>
                    <input
                      id="new-emp-password"
                      type="text"
                      required
                      placeholder="e.g. pass123"
                      value={newEmpPassword}
                      onChange={(e) => setNewEmpPassword(e.target.value)}
                      className="block w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-indigo-500 text-xs font-semibold text-slate-700 transition-all placeholder-slate-400"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="new-emp-email" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="new-emp-email"
                    type="email"
                    required
                    placeholder="e.g. employee@company.com"
                    value={newEmpEmail}
                    onChange={(e) => setNewEmpEmail(e.target.value)}
                    className="block w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-indigo-500 text-xs font-semibold text-slate-700 transition-all placeholder-slate-400"
                  />
                </div>

                <div>
                  <label htmlFor="new-emp-mobile" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                    Mobile Number
                  </label>
                  <input
                    id="new-emp-mobile"
                    type="text"
                    placeholder="e.g. +1 (555) 123-4567"
                    value={newEmpMobile}
                    onChange={(e) => setNewEmpMobile(e.target.value)}
                    className="block w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-indigo-500 text-xs font-semibold text-slate-700 transition-all placeholder-slate-400"
                  />
                </div>

                {newEmpRole === 'employee' && (
                  <div>
                    <label htmlFor="new-emp-dept" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                      Department
                    </label>
                    <select
                      id="new-emp-dept"
                      value={newEmpDept}
                      onChange={(e) => setNewEmpDept(e.target.value)}
                      className="block w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-indigo-500 text-xs font-semibold text-slate-700"
                    >
                      <option value="Engineering">Engineering</option>
                      <option value="Product">Product</option>
                      <option value="Design">Design</option>
                      <option value="Marketing">Marketing</option>
                      <option value="Service">Service</option>
                      <option value="Other">Other (Custom Department)</option>
                    </select>

                    {newEmpDept === 'Other' && (
                      <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-2"
                      >
                        <input
                          id="new-emp-custom-dept"
                          type="text"
                          required
                          placeholder="Type custom department..."
                          value={newEmpCustomDept}
                          onChange={(e) => setNewEmpCustomDept(e.target.value)}
                          className="block w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-indigo-500 text-xs font-semibold text-slate-700 transition-all placeholder-slate-400"
                        />
                      </motion.div>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-md cursor-pointer transition-colors mt-2"
                >
                  Create Account Credentials
                </button>
              </form>

              {/* Collapsible Registered Employees Directory */}
              <div className="pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowDirectory(!showDirectory)}
                  className="w-full flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase tracking-wider hover:text-indigo-600 transition-colors"
                >
                  <span>View Registered Accounts ({users.length})</span>
                  <ChevronDown className={`h-3 w-3 transform transition-transform ${showDirectory ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {showDirectory && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden mt-3 space-y-2 max-h-56 overflow-y-auto pr-1"
                    >
                      {users.map((u) => {
                        const isEditing = editingUserId === u.id;
                        return (
                          <div key={u.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs transition-all">
                            {isEditing ? (
                              <form onSubmit={handleSaveUserEdit} className="space-y-3">
                                <div className="flex items-center gap-2 justify-between border-b border-slate-100 pb-2">
                                  <span className="font-bold text-indigo-600">Editing: {u.id}</span>
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="submit"
                                      className="p-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg cursor-pointer transition-colors flex items-center justify-center"
                                      title="Save Changes"
                                    >
                                      <Check className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingUserId(null)}
                                      className="p-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg cursor-pointer transition-colors flex items-center justify-center"
                                      title="Cancel"
                                    >
                                      <X className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 gap-2">
                                  <div>
                                    <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wide mb-1">
                                      Full Name
                                    </label>
                                    <input
                                      type="text"
                                      required
                                      value={editName}
                                      onChange={(e) => setEditName(e.target.value)}
                                      className="block w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white text-xs font-semibold text-slate-700"
                                    />
                                  </div>

                                  <div className="grid grid-cols-2 gap-2">
                                    <div>
                                      <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wide mb-1">
                                        Password
                                      </label>
                                      <input
                                        type="text"
                                        required
                                        value={editPassword}
                                        onChange={(e) => setEditPassword(e.target.value)}
                                        className="block w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white text-xs font-semibold text-slate-700"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wide mb-1">
                                        Role
                                      </label>
                                      <select
                                        value={editRole}
                                        onChange={(e) => setEditRole(e.target.value as 'employee' | 'admin')}
                                        className="block w-full px-2 py-1.5 border border-slate-200 rounded-lg bg-white text-xs font-semibold text-slate-700"
                                      >
                                        <option value="employee">Employee</option>
                                        <option value="admin">Admin</option>
                                      </select>
                                    </div>
                                  </div>

                                  <div>
                                    <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wide mb-1">
                                      Email Address
                                    </label>
                                    <input
                                      type="email"
                                      required
                                      value={editEmail}
                                      onChange={(e) => setEditEmail(e.target.value)}
                                      className="block w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white text-xs font-semibold text-slate-700"
                                    />
                                  </div>

                                  <div>
                                    <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wide mb-1">
                                      Mobile Number
                                    </label>
                                    <input
                                      type="text"
                                      placeholder="e.g. +1 (555) 123-4567"
                                      value={editMobile}
                                      onChange={(e) => setEditMobile(e.target.value)}
                                      className="block w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white text-xs font-semibold text-slate-700"
                                    />
                                  </div>

                                  {editRole === 'employee' && (
                                    <div>
                                      <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wide mb-1">
                                        Department
                                      </label>
                                      <select
                                        value={editDept}
                                        onChange={(e) => setEditDept(e.target.value)}
                                        className="block w-full px-2 py-1.5 border border-slate-200 rounded-lg bg-white text-xs font-semibold text-slate-700"
                                      >
                                        <option value="Engineering">Engineering</option>
                                        <option value="Product">Product</option>
                                        <option value="Design">Design</option>
                                        <option value="Marketing">Marketing</option>
                                        <option value="Service">Service</option>
                                        <option value="Operations">Operations</option>
                                        <option value="Staff">Staff</option>
                                      </select>
                                    </div>
                                  )}
                                </div>
                              </form>
                            ) : (
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 overflow-hidden">
                                  <img src={u.avatar} alt={u.name} className="h-7 w-7 rounded-full bg-slate-200 flex-shrink-0" referrerPolicy="no-referrer" />
                                  <div className="overflow-hidden">
                                    <p className="font-bold text-slate-800 flex items-center gap-1 truncate">
                                      {u.name}
                                      {u.role === 'admin' && (
                                        <span className="px-1 py-0.2 text-[8px] bg-amber-50 text-amber-700 border border-amber-200 rounded font-bold">Admin</span>
                                      )}
                                    </p>
                                    <p className="text-[10px] text-slate-400 font-mono truncate">
                                      {u.id} · {u.role === 'admin' ? 'Admin Group' : u.department}
                                    </p>
                                    <p className="text-[9px] text-slate-400 font-medium truncate max-w-[130px]">{u.email}</p>
                                    {u.mobile && (
                                      <p className="text-[9px] text-indigo-600 font-semibold font-mono truncate max-w-[130px]" title="Mobile Number">{u.mobile}</p>
                                    )}
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 flex-shrink-0">
                                  <div className="text-right">
                                    <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700 text-[9px] font-bold font-mono border border-slate-300 shadow-sm" title="Login Password">
                                      {u.password}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => startEditingUser(u)}
                                      className="p-1 bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 rounded-lg cursor-pointer transition-colors"
                                      title="Edit User"
                                    >
                                      <Edit2 className="h-3 w-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteUserClick(u.id)}
                                      className="p-1 bg-slate-100 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer transition-colors"
                                      title="Delete User"
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

            </div>



          </div>

        </div>

      </main>

      <footer className="bg-white border-t border-slate-100 py-6 text-center text-xs text-slate-400">
        <p>© 2026 Company Administration Portal. All operations audited.</p>
      </footer>
    </div>
  );
}
