import React, { useState, useEffect } from 'react';
import { User, AttendanceRecord, AttendanceStatus, Holiday } from '../types';
import { calculateHours } from '../data';
import { 
  Clock, Calendar, LogOut, FileText, Send, UserCheck, CheckCircle2, 
  XCircle, AlertCircle, PlusCircle, Filter, CalendarDays, ClipboardCheck, List,
  Edit2, Save, X, Camera, Settings, Key, Mail, Lock, Eye, EyeOff
} from 'lucide-react';
import { motion } from 'motion/react';
import BradysLogo from './BradysLogo';
import CalendarView from './CalendarView';
import CompanyMapSelector from './CompanyMapSelector';

interface EmployeeDashboardProps {
  currentUser: User;
  onLogout: () => void;
  attendanceRecords: AttendanceRecord[];
  onAddRecord: (record: AttendanceRecord) => void;
  onUpdateRecord: (record: AttendanceRecord) => void;
  onUpdateUser: (user: User) => void;
  holidays: Holiday[];
}

export default function EmployeeDashboard({ 
  currentUser, 
  onLogout, 
  attendanceRecords, 
  onAddRecord, 
  onUpdateRecord,
  onUpdateUser,
  holidays
}: EmployeeDashboardProps) {
  
  // Realtime clock
  const [currentTime, setCurrentTime] = useState(new Date());
  
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Profile Edit State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState(currentUser.name);
  const [profileEmail, setProfileEmail] = useState(currentUser.email);
  const [profilePassword, setProfilePassword] = useState(currentUser.password);
  const [profileMobile, setProfileMobile] = useState(currentUser.mobile || '');
  const [showProfilePassword, setShowProfilePassword] = useState(false);
  const [profileSuccessMsg, setProfileSuccessMsg] = useState('');

  const handleOpenProfileEdit = () => {
    setProfileName(currentUser.name);
    setProfileEmail(currentUser.email);
    setProfilePassword(currentUser.password);
    setProfileMobile(currentUser.mobile || '');
    setShowProfilePassword(false);
    setProfileSuccessMsg('');
    setIsEditingProfile(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim() || !profileEmail.trim() || !profilePassword.trim()) {
      alert('Please fill in all profile fields.');
      return;
    }
    onUpdateUser({
      ...currentUser,
      name: profileName.trim(),
      email: profileEmail.trim(),
      password: profilePassword.trim(),
      mobile: profileMobile.trim()
    });
    setProfileSuccessMsg('Profile updated successfully!');
    setTimeout(() => {
      setIsEditingProfile(false);
      setProfileSuccessMsg('');
    }, 1200);
  };

  // Form State
  const todayStr = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [clockInTime, setClockInTime] = useState('09:00');
  const [clockOutTime, setClockOutTime] = useState('17:00');
  const [siteName, setSiteName] = useState('');
  const [customSiteName, setCustomSiteName] = useState('');
  const [attendanceType, setAttendanceType] = useState<'Present' | 'PL' | 'CL' | 'C-OFF' | 'TRAVALING'>('Present');
  const [notes, setNotes] = useState('');
  const [isFullLog, setIsFullLog] = useState(true); // Toggle between full log vs ongoing check-in
  
  // Profile Photo Upload Ref and Handlers
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        alert('Image size should be less than 2MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          onUpdateUser({
            ...currentUser,
            avatar: reader.result
          });
        }
      };
      reader.readAsDataURL(file);
    }
  };
  
  // History Filter
  const [statusFilter, setStatusFilter] = useState<AttendanceStatus | 'all'>('all');
  const [ledgerView, setLedgerView] = useState<'list' | 'calendar'>('calendar');

  // Editing state for existing records
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
  const [editDate, setEditDate] = useState('');
  const [editClockIn, setEditClockIn] = useState('');
  const [editClockOut, setEditClockOut] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editSiteName, setEditSiteName] = useState('');
  const [editCustomSiteName, setEditCustomSiteName] = useState('');
  const [editAttendanceType, setEditAttendanceType] = useState<'Present' | 'PL' | 'CL' | 'C-OFF' | 'TRAVALING'>('Present');

  const handleStartEdit = (record: AttendanceRecord) => {
    setEditingRecordId(record.id);
    setEditDate(record.date);
    setEditClockIn(record.clockIn);
    setEditClockOut(record.clockOut);
    setEditNotes(record.notes || '');
    setEditAttendanceType(record.attendanceType || 'Present');
    
    // Set siteName state
    const knownSites = [
      'Home',
      'Office'
    ];
    if (knownSites.includes(record.siteName)) {
      setEditSiteName(record.siteName);
      setEditCustomSiteName('');
    } else if (['Paid Leave', 'Casual Leave', 'Compensatory Off'].includes(record.siteName)) {
      setEditSiteName('');
      setEditCustomSiteName('');
    } else {
      setEditSiteName('Other');
      setEditCustomSiteName(record.siteName);
    }
  };

  const handleCancelEdit = () => {
    setEditingRecordId(null);
  };

  const handleSaveEdit = (record: AttendanceRecord) => {
    if (!editDate) {
      alert('Please select a date.');
      return;
    }
    
    const isLeave = ['PL', 'CL', 'C-OFF'].includes(editAttendanceType);
    if (!isLeave && !editClockIn) {
      alert('Please enter a Clock-In time.');
      return;
    }
    if (!isLeave && !editClockOut) {
      alert('Please enter a Clock-Out time.');
      return;
    }

    const calculatedHrs = isLeave ? 8 : calculateHours(editClockIn, editClockOut);
    let finalSiteName = '';
    if (isLeave) {
      finalSiteName = editAttendanceType === 'PL' ? 'Paid Leave' : editAttendanceType === 'CL' ? 'Casual Leave' : 'Compensatory Off';
    } else {
      finalSiteName = editSiteName === 'Other' ? (editCustomSiteName.trim() || 'Other Site') : (editSiteName || 'Office');
    }

    const updatedRecord: AttendanceRecord = {
      ...record,
      date: editDate,
      clockIn: isLeave ? '09:00' : editClockIn,
      clockOut: isLeave ? '17:00' : editClockOut,
      notes: editNotes.trim(),
      attendanceType: editAttendanceType,
      siteName: finalSiteName,
      hoursWorked: calculatedHrs,
    };

    onUpdateRecord(updatedRecord);
    setEditingRecordId(null);
  };

  // Filter logs for this employee
  const myRecords = attendanceRecords
    .filter((r) => r.employeeId === currentUser.id)
    .sort((a, b) => b.date.localeCompare(a.date));

  // Determine current day's logged status
  const todayRecord = myRecords.find(r => r.date === todayStr);

  const handleQuickClockIn = () => {
    const hours = String(currentTime.getHours()).padStart(2, '0');
    const minutes = String(currentTime.getMinutes()).padStart(2, '0');
    setClockInTime(`${hours}:${minutes}`);
  };

  const handleQuickClockOut = () => {
    const hours = String(currentTime.getHours()).padStart(2, '0');
    const minutes = String(currentTime.getMinutes()).padStart(2, '0');
    setClockOutTime(`${hours}:${minutes}`);
  };

  const handleSubmitAttendance = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedDate) return;

    // Check if a record already exists for this date
    const dateConflict = myRecords.find(r => r.date === selectedDate);
    if (dateConflict && dateConflict.status === 'pending') {
      alert(`You already have a pending attendance request for ${selectedDate}.`);
      return;
    }

    const isLeave = ['PL', 'CL', 'C-OFF'].includes(attendanceType);
    if (!isLeave && !siteName) {
      alert('Please select a Company / Office Location.');
      return;
    }

    const calculatedHrs = isLeave ? 8 : calculateHours(clockInTime, clockOutTime);
    let finalSiteName = '';
    if (isLeave) {
      finalSiteName = attendanceType === 'PL' ? 'Paid Leave' : attendanceType === 'CL' ? 'Casual Leave' : 'Compensatory Off';
    } else {
      finalSiteName = siteName === 'Other' ? (customSiteName.trim() || 'Other Site') : siteName;
    }

    const newRecord: AttendanceRecord = {
      id: `REC${Date.now().toString().slice(-4)}${Math.floor(Math.random() * 10)}`,
      employeeId: currentUser.id,
      employeeName: currentUser.name,
      department: currentUser.department || 'Staff',
      date: selectedDate,
      clockIn: isLeave ? '09:00' : clockInTime,
      clockOut: isLeave ? '17:00' : clockOutTime,
      status: 'pending', // Starts as pending until Admin approves
      notes: notes.trim() || (isLeave ? `${attendanceType} request submitted.` : 'Logged via web portal.'),
      siteName: finalSiteName,
      attendanceType: attendanceType,
      hoursWorked: calculatedHrs,
      adminComment: ''
    };

    onAddRecord(newRecord);
    setNotes('');
    setCustomSiteName('');
    setSiteName('');
    setAttendanceType('Present');
    alert(`Success! Your attendance request for ${selectedDate} (${attendanceType}) has been submitted to your supervisor for approval.`);
  };

  const filteredRecords = statusFilter === 'all'
    ? myRecords
    : myRecords.filter(r => r.status === statusFilter);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      
      {/* Upper Navigation Rail */}
      <header className="sticky top-0 z-10 bg-white border-b border-slate-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <BradysLogo height={38} showSlogan={false} className="opacity-95" />
            <div className="h-8 w-px bg-slate-200 hidden xs:block"></div>
            <div className="hidden xs:block">
              <p className="text-[10px] text-slate-400 font-bold tracking-wider uppercase">Portal Access</p>
              <h2 className="text-xs font-extrabold text-slate-600 uppercase tracking-tight">Employee Workspace</h2>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:flex items-center gap-3 text-right">
              <div>
                <p className="text-xs font-bold text-slate-900">{currentUser.name}</p>
                <p className="text-[10px] text-slate-400 font-medium font-mono">
                  {currentUser.id} · {currentUser.department}
                  {currentUser.mobile && ` · ${currentUser.mobile}`}
                </p>
              </div>
              <img 
                src={currentUser.avatar} 
                alt={currentUser.name} 
                className="h-9 w-9 rounded-full ring-2 ring-indigo-100 hover:ring-indigo-400 cursor-pointer transition-all duration-200 hover:scale-105 shadow-xs shrink-0"
                referrerPolicy="no-referrer"
                onClick={handleAvatarClick}
                title="Click to change your profile photo"
              />
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept="image/*" 
                className="hidden" 
              />
            </div>

            <button
              id="employee-edit-profile-button"
              onClick={handleOpenProfileEdit}
              className="flex items-center justify-center gap-1.5 px-3 py-1.5 border border-slate-200 hover:border-indigo-200 text-xs font-semibold text-slate-600 hover:text-indigo-600 rounded-lg bg-white cursor-pointer transition-colors"
              title="Edit Profile Settings"
            >
              <Settings className="h-3.5 w-3.5" />
              <span className="hidden xs:inline">Edit Profile</span>
            </button>

            <button
              id="employee-logout-button"
              onClick={onLogout}
              className="flex items-center justify-center gap-1.5 px-3 py-1.5 border border-slate-200 hover:border-rose-200 text-xs font-semibold text-slate-600 hover:text-rose-600 rounded-lg bg-white cursor-pointer transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Welcome and live clock card */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-900 rounded-2xl p-6 text-white shadow-xl flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
              <Clock className="h-44 w-44" />
            </div>
            
            <div>
              <span className="bg-indigo-500/20 text-indigo-300 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border border-indigo-400/20">
                Logged In Session
              </span>
              <h1 className="text-2xl font-bold mt-4 tracking-tight">
                Welcome back, {currentUser.name}!
              </h1>
              <p className="text-xs text-indigo-200 mt-1 max-w-md">
                Easily log your hours, correct past attendance dates, and review approval responses from your operations administrator.
              </p>
            </div>

            <div className="mt-8 pt-4 border-t border-indigo-800/40 flex flex-wrap gap-y-4 gap-x-8 items-center justify-between">
              <div>
                <p className="text-[10px] text-indigo-300 uppercase tracking-widest font-semibold">Current Local Time</p>
                <p className="text-2xl font-black font-mono tracking-tight text-white mt-0.5">
                  {currentTime.toLocaleTimeString()}
                </p>
              </div>
              <div className="text-left">
                <p className="text-[10px] text-indigo-300 uppercase tracking-widest font-semibold">Today's Date</p>
                <p className="text-sm font-bold mt-1 text-indigo-100 flex items-center gap-1.5">
                  <CalendarDays className="h-4 w-4 text-indigo-400" />
                  {currentTime.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
              </div>
            </div>
          </div>

          {/* Quick status summary */}
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-md flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                <ClipboardCheck className="h-4 w-4 text-indigo-600" />
                Your Log Summary
              </h3>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b border-slate-50">
                  <span className="text-xs text-slate-500 font-medium">Today's Status ({todayStr})</span>
                  {todayRecord ? (
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                      todayRecord.status === 'approved' 
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                        : todayRecord.status === 'rejected'
                        ? 'bg-rose-50 text-rose-700 border border-rose-100'
                        : 'bg-amber-50 text-amber-700 border border-amber-100'
                    }`}>
                      {todayRecord.status}
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold uppercase text-slate-400">Unsubmitted</span>
                  )}
                </div>

                <div className="flex justify-between items-center py-2 border-b border-slate-50">
                  <span className="text-xs text-slate-500 font-medium">Pending Approvals</span>
                  <span className="font-mono text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full">
                    {myRecords.filter(r => r.status === 'pending').length}
                  </span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-slate-50">
                  <span className="text-xs text-slate-500 font-medium">Approved Logs</span>
                  <span className="font-mono text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                    {myRecords.filter(r => r.status === 'approved').length} logs
                  </span>
                </div>

                <div className="flex justify-between items-center py-2">
                  <span className="text-xs text-slate-500 font-medium">Comp Off (C-OFF) Earned</span>
                  <span className="font-mono text-xs font-bold text-purple-600 bg-purple-50 px-2.5 py-0.5 rounded-full">
                    {myRecords.filter(r => r.status === 'approved' && r.attendanceType === 'C-OFF').length} days
                  </span>
                </div>
              </div>

              {/* Company Holidays & Policy */}
              <div className="mt-4 pt-3 border-t border-slate-100 bg-slate-50/70 p-3 rounded-xl border border-slate-100">
                <span className="text-[10px] font-extrabold text-indigo-700 uppercase tracking-wider block mb-1">C-OFF Rules & Holidays</span>
                <p className="text-[10px] text-slate-500 leading-normal mb-2 font-medium">
                  Working on a holiday, 2nd or 3rd Saturday, or any Sunday is automatically logged as a Compensatory Off (C-OFF).
                </p>
                <div className="space-y-1 max-h-24 overflow-y-auto pr-1">
                  {holidays.length === 0 ? (
                    <span className="text-[9px] text-slate-400 italic">No registered holidays.</span>
                  ) : (
                    holidays.map(h => (
                      <div key={h.id} className="flex justify-between items-center text-[9px] text-slate-600 font-semibold py-0.5 border-b border-slate-100/50 last:border-0">
                        <span className="truncate max-w-[140px] text-slate-700">{h.name}</span>
                        <span className="font-mono text-[8px] bg-slate-200 px-1 py-0.2 rounded text-slate-600">{h.date}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>

            <div className="pt-4 border-t border-slate-100 text-xs text-slate-400 font-medium flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-indigo-500"></span>
              All submissions undergo manual admin approval.
            </div>
          </div>
        </div>

        {/* Dynamic attendance submission card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Submit form */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-100 p-6 shadow-md">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
              <PlusCircle className="h-4 w-4 text-indigo-600" />
              Log Attendance Entry
            </h2>

            <form onSubmit={handleSubmitAttendance} className="space-y-4">
              
              {/* Date Selection */}
              <div>
                <label htmlFor="emp-date-input" className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                  Select Attendance Date
                </label>
                <div className="relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <input
                    id="emp-date-input"
                    type="date"
                    required
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-xs font-semibold text-slate-700"
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  You can select past dates to submit retro-active attendance claims.
                </p>
              </div>

              {/* Time Fields */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label htmlFor="emp-clock-in-time" className="block text-xs font-bold text-slate-500 uppercase tracking-wide">
                      Clock-In Time
                    </label>
                    <button
                      type="button"
                      onClick={handleQuickClockIn}
                      className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5 cursor-pointer"
                    >
                      <Clock className="h-2.5 w-2.5" />
                      Now
                    </button>
                  </div>
                  <input
                    id="emp-clock-in-time"
                    type="time"
                    required
                    value={clockInTime}
                    onChange={(e) => setClockInTime(e.target.value)}
                    className="block w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-indigo-500 text-xs font-bold text-slate-700"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label htmlFor="emp-clock-out-time" className="block text-xs font-bold text-slate-500 uppercase tracking-wide">
                      Clock-Out Time
                    </label>
                    <button
                      type="button"
                      onClick={handleQuickClockOut}
                      className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5 cursor-pointer"
                    >
                      <Clock className="h-2.5 w-2.5" />
                      Now
                    </button>
                  </div>
                  <input
                    id="emp-clock-out-time"
                    type="time"
                    required
                    value={clockOutTime}
                    onChange={(e) => setClockOutTime(e.target.value)}
                    className="block w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-indigo-500 text-xs font-bold text-slate-700"
                  />
                </div>
              </div>

              {/* Hours calculation hint */}
              <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between text-xs border border-slate-100">
                <span className="text-slate-500 font-medium">Calculated Duration:</span>
                <span className="font-mono font-bold text-indigo-600">
                  {calculateHours(clockInTime, clockOutTime)} hours
                </span>
              </div>

              {/* Attendance Type Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                  Attendance Type
                </label>
                <div className="grid grid-cols-5 gap-1.5 bg-slate-50 p-1 rounded-xl border border-slate-100">
                  {(['Present', 'PL', 'CL', 'C-OFF', 'TRAVALING'] as const).map((type) => {
                    const isSelected = attendanceType === type;
                    let colorClasses = '';
                    if (isSelected) {
                      if (type === 'Present') colorClasses = 'bg-emerald-600 text-white shadow-xs';
                      else if (type === 'PL') colorClasses = 'bg-indigo-600 text-white shadow-xs';
                      else if (type === 'CL') colorClasses = 'bg-amber-500 text-white shadow-xs';
                      else if (type === 'C-OFF') colorClasses = 'bg-purple-600 text-white shadow-xs';
                      else if (type === 'TRAVALING') colorClasses = 'bg-blue-600 text-white shadow-xs';
                    } else {
                      colorClasses = 'bg-white hover:bg-slate-100 text-slate-600 hover:text-slate-800 border border-slate-100';
                    }

                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setAttendanceType(type)}
                        className={`py-2 px-0.5 rounded-lg text-[9px] font-extrabold text-center uppercase tracking-wide transition-all cursor-pointer ${colorClasses}`}
                        title={
                          type === 'Present' ? 'Present (Normal Work)' :
                          type === 'PL' ? 'Paid Leave' :
                          type === 'CL' ? 'Casual Leave' :
                          type === 'C-OFF' ? 'Compensatory Off' : 'Business Travel'
                        }
                      >
                        {type}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Work Site Selection */}
              <div>
                {['PL', 'CL', 'C-OFF'].includes(attendanceType) ? (
                  <div className="p-3 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-xs font-bold text-slate-400 text-center">
                    Not Applicable (Leave Mode Active)
                  </div>
                ) : (
                  <CompanyMapSelector
                    selectedSite={siteName}
                    customSiteName={customSiteName}
                    onSelectSite={(site, customName) => {
                      setSiteName(site);
                      if (customName) {
                        setCustomSiteName(customName);
                      }
                    }}
                  />
                )}
              </div>

              {/* Work Description Notes */}
              <div>
                <label htmlFor="emp-notes-input" className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                  Check-In Note / Task Description
                </label>
                <div className="relative rounded-md shadow-sm">
                  <div className="absolute top-3 left-3 pointer-events-none text-slate-400">
                    <FileText className="h-4 w-4" />
                  </div>
                  <textarea
                    id="emp-notes-input"
                    rows={3}
                    placeholder="e.g. Worked on UI components sprint task, sync-up call with clients..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-indigo-500 text-xs text-slate-700 placeholder-slate-400"
                  />
                </div>
              </div>

              <button
                id="emp-submit-entry-button"
                type="submit"
                className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-md text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 cursor-pointer transition-colors"
              >
                <Send className="h-3.5 w-3.5" />
                Submit Entry for Admin Approval
              </button>
            </form>
          </div>

          {/* Historical Logs List */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-100 p-6 shadow-md flex flex-col">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-6 border-b border-slate-100 pb-4">
              <div className="space-y-1">
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-indigo-600" />
                  Attendance Log Ledger
                </h2>
                <p className="text-[10px] text-slate-400">View logged attendance days and verification status.</p>
              </div>

              {/* View Switcher Tabs & Filter */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="bg-slate-100 p-0.5 rounded-xl flex items-center">
                  <button
                    type="button"
                    onClick={() => setLedgerView('calendar')}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-all ${
                      ledgerView === 'calendar'
                        ? 'bg-white text-indigo-700 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    Calendar Format
                  </button>
                  <button
                    type="button"
                    onClick={() => setLedgerView('list')}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-all ${
                      ledgerView === 'list'
                        ? 'bg-white text-indigo-700 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <List className="h-3.5 w-3.5" />
                    List Ledger
                  </button>
                </div>

                {ledgerView === 'list' && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-400"><Filter className="h-3.5 w-3.5" /></span>
                    <select
                      id="emp-status-filter"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value as AttendanceStatus | 'all')}
                      className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 focus:ring-1 focus:ring-indigo-500 bg-slate-50 cursor-pointer"
                    >
                      <option value="all">All ({myRecords.length})</option>
                      <option value="approved">Approved</option>
                      <option value="pending">Pending</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>
                )}
              </div>
            </div>

            {/* View Render */}
            {ledgerView === 'calendar' ? (
              <div className="flex-1">
                <CalendarView 
                  records={myRecords} 
                  onDateSelect={setSelectedDate} 
                  selectedFormDate={selectedDate} 
                  onUpdateRecord={onUpdateRecord}
                  holidays={holidays}
                />
              </div>
            ) : (
              /* List entries */
              <div className="flex-1 space-y-4 max-h-[500px] overflow-y-auto pr-1">
                {filteredRecords.length === 0 ? (
                  <div id="no-records-view" className="h-48 rounded-xl border border-dashed border-slate-200 flex flex-col items-center justify-center text-center p-6 bg-slate-50/50">
                    <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-2">
                      <AlertCircle className="h-5 w-5" />
                    </div>
                    <p className="text-xs font-bold text-slate-600">No entries found</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Try altering the status filter or submit a new entry.</p>
                  </div>
                ) : (                  filteredRecords.map((record, index) => (
                    <motion.div
                      key={record.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(index * 0.05, 0.4) }}
                      className="p-4 rounded-xl border border-slate-100 bg-slate-50/30 hover:bg-slate-50 transition-colors space-y-3"
                    >
                      {editingRecordId === record.id ? (
                        <div className="space-y-3 bg-white p-4 rounded-xl border border-indigo-100 shadow-sm text-left">
                          <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
                            <span className="text-xs font-black text-indigo-900 uppercase tracking-wider flex items-center gap-1">
                              <Edit2 className="h-3 w-3 text-indigo-500" /> Correct Pending Entry ({record.id})
                            </span>
                            <span className="text-[10px] text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full font-bold uppercase font-mono">
                              Pending Review
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {/* Date */}
                            <div>
                              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">
                                Date
                              </label>
                              <input
                                type="date"
                                value={editDate}
                                onChange={(e) => setEditDate(e.target.value)}
                                className="block w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:ring-1 focus:ring-indigo-500 font-semibold"
                              />
                            </div>

                            {/* Attendance Type */}
                            <div>
                              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">
                                Attendance Type
                              </label>
                              <select
                                value={editAttendanceType}
                                onChange={(e) => setEditAttendanceType(e.target.value as any)}
                                className="block w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:ring-1 focus:ring-indigo-500 font-semibold"
                              >
                                <option value="Present">Present</option>
                                <option value="TRAVALING">Traveling</option>
                                <option value="PL">Paid Leave (PL)</option>
                                <option value="CL">Casual Leave (CL)</option>
                                <option value="C-OFF">Comp Off (C-OFF)</option>
                              </select>
                            </div>
                          </div>

                          {/* Times (only if not leave) */}
                          {!['PL', 'CL', 'C-OFF'].includes(editAttendanceType) && (
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">
                                  Clock In
                                </label>
                                <input
                                  type="time"
                                  value={editClockIn}
                                  onChange={(e) => setEditClockIn(e.target.value)}
                                  className="block w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:ring-1 focus:ring-indigo-500 font-semibold font-mono"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">
                                  Clock Out
                                </label>
                                <input
                                  type="time"
                                  value={editClockOut}
                                  onChange={(e) => setEditClockOut(e.target.value)}
                                  className="block w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:ring-1 focus:ring-indigo-500 font-semibold font-mono"
                                />
                              </div>
                            </div>
                          )}

                          {/* Location (only if not leave) */}
                          {!['PL', 'CL', 'C-OFF'].includes(editAttendanceType) && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">
                                  Office Location
                                </label>
                                <select
                                  value={editSiteName}
                                  onChange={(e) => setEditSiteName(e.target.value)}
                                  className="block w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:ring-1 focus:ring-indigo-500 font-semibold text-slate-700 cursor-pointer"
                                >
                                  <option value="Home">Home</option>
                                  <option value="Office">Office</option>
                                  <option value="Other">Other / Custom Location</option>
                                </select>
                              </div>

                              {editSiteName === 'Other' && (
                                <div>
                                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">
                                    Custom Name
                                  </label>
                                  <input
                                    type="text"
                                    placeholder="Enter site name..."
                                    value={editCustomSiteName}
                                    onChange={(e) => setEditCustomSiteName(e.target.value)}
                                    className="block w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:ring-1 focus:ring-indigo-500 font-semibold"
                                  />
                                </div>
                              )}
                            </div>
                          )}

                          {/* Notes */}
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">
                              Notes / Reasons
                            </label>
                            <input
                              type="text"
                              value={editNotes}
                              onChange={(e) => setEditNotes(e.target.value)}
                              placeholder="Describe reasons or details..."
                              className="block w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:ring-1 focus:ring-indigo-500 font-semibold text-slate-700"
                            />
                          </div>

                          {/* Action buttons */}
                          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                            <button
                              type="button"
                              onClick={handleCancelEdit}
                              className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-[11px] font-bold text-slate-500 rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              <X className="h-3 w-3" /> Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSaveEdit(record)}
                              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-[11px] font-bold text-white rounded-lg flex items-center gap-1 cursor-pointer transition-colors shadow-sm"
                            >
                              <Save className="h-3 w-3" /> Save Changes
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-start justify-between gap-2">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-slate-900 font-mono">
                                  {record.date}
                                </span>
                                <span className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wide ${
                                  record.status === 'approved' 
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                    : record.status === 'rejected'
                                    ? 'bg-rose-50 text-rose-700 border border-rose-100'
                                    : 'bg-amber-50 text-amber-700 border border-amber-100'
                                }`}>
                                  {record.status === 'approved' && <CheckCircle2 className="h-2.5 w-2.5" />}
                                  {record.status === 'rejected' && <XCircle className="h-2.5 w-2.5" />}
                                  {record.status === 'pending' && <AlertCircle className="h-2.5 w-2.5 animate-pulse" />}
                                  {record.status}
                                </span>

                                {/* Attendance Type badge */}
                                <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[9px] font-extrabold uppercase tracking-wide border ${
                                  (record.attendanceType || 'Present') === 'Present'
                                    ? 'bg-emerald-50/80 text-emerald-800 border-emerald-200'
                                    : (record.attendanceType || 'Present') === 'PL'
                                    ? 'bg-indigo-50/80 text-indigo-800 border-indigo-200'
                                    : (record.attendanceType || 'Present') === 'CL'
                                    ? 'bg-amber-50/80 text-amber-800 border-amber-200'
                                    : (record.attendanceType || 'Present') === 'C-OFF'
                                    ? 'bg-purple-50/80 text-purple-800 border-purple-200'
                                    : 'bg-blue-50/80 text-blue-800 border-blue-200'
                                }`}>
                                  {record.attendanceType || 'Present'}
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                                <p className="flex items-center gap-1">
                                  <Clock className="h-3 w-3 text-slate-400" />
                                  <span className="font-semibold text-slate-700">{record.clockIn}</span> to <span className="font-semibold text-slate-700">{record.clockOut}</span>
                                </p>
                                <p className="font-semibold text-indigo-600">
                                  · {record.hoursWorked} hours worked
                                </p>
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold border border-slate-200">
                                  <span className="text-xs">📍</span> {record.siteName}
                                </span>
                              </div>
                            </div>

                            <span className="text-[10px] text-slate-400 font-mono">
                              {record.id}
                            </span>
                          </div>

                          <div className="text-xs bg-white border border-slate-100 p-2.5 rounded-lg text-slate-600 italic">
                            "{record.notes}"
                          </div>

                          {/* Admin Response */}
                          {record.status !== 'pending' && (
                            <div className={`p-2.5 rounded-lg text-xs flex items-start gap-2 ${
                              record.status === 'approved' ? 'bg-emerald-50/50 text-emerald-800' : 'bg-rose-50/50 text-rose-800'
                            }`}>
                              <UserCheck className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                              <div>
                                <p className="font-bold uppercase text-[9px] tracking-wide mb-0.5">Admin Response</p>
                                <p className="italic">
                                  {record.adminComment || 'Approved with no specific comments.'}
                                </p>
                              </div>
                            </div>
                          )}

                          {/* Correction button (for pending logs) */}
                          {record.status === 'pending' && (
                            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100/50">
                              <button
                                type="button"
                                onClick={() => handleStartEdit(record)}
                                className="px-2.5 py-1 bg-white hover:bg-indigo-50/50 border border-slate-200 hover:border-indigo-200 text-[10px] font-bold text-slate-600 hover:text-indigo-700 rounded-lg flex items-center gap-1 cursor-pointer transition-all"
                              >
                                <Edit2 className="h-2.5 w-2.5 text-slate-400" />
                                Correct Date & Time
                              </button>
                            </div>
                          )}
                        </>
                      )}
                    </motion.div>
                  ))
                )}
              </div>
            )}
          </div>

        </div>

      </main>

      {/* Edit Profile Modal */}
      {isEditingProfile && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl max-w-md w-full border border-slate-100 shadow-2xl overflow-hidden text-slate-800"
          >
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Settings className="h-5 w-5 text-indigo-400 animate-spin" style={{ animationDuration: '4s' }} />
                <h3 className="text-sm font-bold uppercase tracking-wider">Update Personal Profile</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsEditingProfile(false)}
                className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="p-6 space-y-4 text-left">
              {profileSuccessMsg ? (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-emerald-50 text-emerald-700 px-4 py-3 rounded-xl text-xs font-semibold border border-emerald-100 flex items-center gap-2"
                >
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
                  {profileSuccessMsg}
                </motion.div>
              ) : null}

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">
                  Employee ID (Permanent)
                </label>
                <input
                  type="text"
                  disabled
                  value={currentUser.id}
                  className="block w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-100 text-slate-400 font-mono select-none"
                />
              </div>

              <div>
                <label htmlFor="profile-name" className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">
                  Full Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  required
                  placeholder="Your Full Name"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="block w-full px-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-1 focus:ring-indigo-500 text-slate-800 font-semibold bg-slate-50/50"
                />
              </div>

              <div>
                <label htmlFor="profile-email" className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">
                  Email Address
                </label>
                <input
                  id="profile-email"
                  type="email"
                  required
                  placeholder="you@company.com"
                  value={profileEmail}
                  onChange={(e) => setProfileEmail(e.target.value)}
                  className="block w-full px-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-1 focus:ring-indigo-500 text-slate-800 font-semibold bg-slate-50/50"
                />
              </div>

              <div>
                <label htmlFor="profile-mobile" className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">
                  Mobile Number
                </label>
                <input
                  id="profile-mobile"
                  type="text"
                  placeholder="e.g. +1 (555) 123-4567"
                  value={profileMobile}
                  onChange={(e) => setProfileMobile(e.target.value)}
                  className="block w-full px-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-1 focus:ring-indigo-500 text-slate-800 font-semibold bg-slate-50/50"
                />
              </div>

              <div>
                <label htmlFor="profile-password" className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">
                  Account Password
                </label>
                <div className="relative rounded-md shadow-xs">
                  <input
                    id="profile-password"
                    type={showProfilePassword ? 'text' : 'password'}
                    required
                    placeholder="Enter new password"
                    value={profilePassword}
                    onChange={(e) => setProfilePassword(e.target.value)}
                    className="block w-full px-3 pr-10 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-1 focus:ring-indigo-500 text-slate-800 font-semibold bg-slate-50/50 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowProfilePassword(!showProfilePassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showProfilePassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditingProfile(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm cursor-pointer transition-colors"
                >
                  Save Updates
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-white border-t border-slate-100 py-6 text-center text-xs text-slate-400">
        <p>© 2026 Operations & HR Ledger Management. Authenticated secure session.</p>
      </footer>
    </div>
  );
}
