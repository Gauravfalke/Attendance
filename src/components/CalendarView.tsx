import React, { useState } from 'react';
import { AttendanceRecord, AttendanceStatus, Holiday } from '../types';
import { calculateHours, isDateHolidayOrCompOffDay } from '../data';
import { 
  ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, CheckCircle2, 
  XCircle, AlertCircle, PlusCircle, Info, ExternalLink, HelpCircle,
  Edit2, Save, X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CalendarViewProps {
  records: AttendanceRecord[];
  onDateSelect: (dateStr: string) => void;
  selectedFormDate: string;
  onUpdateRecord: (record: AttendanceRecord) => void;
  holidays: Holiday[];
}

export default function CalendarView({ records, onDateSelect, selectedFormDate, onUpdateRecord, holidays }: CalendarViewProps) {
  // Use June 2026 as initial state since our mock dataset and local time are June 2026
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(5); // 0-indexed (5 = June)

  // Selected date to view detailed log card
  const [activeDetailRecord, setActiveDetailRecord] = useState<AttendanceRecord | null>(null);

  // Editing state for detailed popup
  const [isEditing, setIsEditing] = useState(false);
  const [editDate, setEditDate] = useState('');
  const [editClockIn, setEditClockIn] = useState('');
  const [editClockOut, setEditClockOut] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editSiteName, setEditSiteName] = useState('');
  const [editCustomSiteName, setEditCustomSiteName] = useState('');
  const [editAttendanceType, setEditAttendanceType] = useState<'Present' | 'PL' | 'CL' | 'C-OFF' | 'TRAVALING'>('Present');

  const handleStartEdit = (record: AttendanceRecord) => {
    setIsEditing(true);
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
    setIsEditing(false);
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
    setActiveDetailRecord(updatedRecord); // update active record to show corrected values
    setIsEditing(false);
  };

  // Month names
  const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Days of week
  const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Get number of days in the current month
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  // Get the day index of the first day of the month (0 = Sunday, 1 = Monday, etc.)
  const getFirstDayOfMonthIndex = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDayIndex = getFirstDayOfMonthIndex(currentYear, currentMonth);

  // Handle month navigation
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const handleGoToToday = () => {
    const today = new Date();
    // Default to the actual system context date (2026-06-28)
    setCurrentYear(2026);
    setCurrentMonth(5); // June
  };

  // Build the list of days to display in the calendar grid
  const calendarCells = [];

  // 1. Add empty padding cells for days of previous month
  for (let i = 0; i < firstDayIndex; i++) {
    calendarCells.push({
      dayNumber: null,
      dateString: null,
      isCurrentMonth: false
    });
  }

  // 2. Add actual days of current month
  for (let day = 1; day <= daysInMonth; day++) {
    const monthStr = String(currentMonth + 1).padStart(2, '0');
    const dayStr = String(day).padStart(2, '0');
    const dateString = `${currentYear}-${monthStr}-${dayStr}`;

    calendarCells.push({
      dayNumber: day,
      dateString,
      isCurrentMonth: true
    });
  }

  // Group records by date for fast lookup
  const recordsMap = new Map<string, AttendanceRecord>();
  records.forEach(r => {
    recordsMap.set(r.date, r);
  });

  return (
    <div className="space-y-6" id="attendance-calendar-root">
      {/* Calendar Header / Nav */}
      <div className="flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-100">
        <div className="flex items-center gap-2">
          <CalendarIcon className="h-4.5 w-4.5 text-indigo-600" />
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider font-mono">
            {MONTH_NAMES[currentMonth]} {currentYear}
          </h3>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="p-1.5 hover:bg-slate-200 text-slate-600 rounded-lg cursor-pointer transition-colors"
            title="Previous Month"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleGoToToday}
            className="px-2.5 py-1 text-[10px] font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg cursor-pointer transition-colors"
          >
            June 2026
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            className="p-1.5 hover:bg-slate-200 text-slate-600 rounded-lg cursor-pointer transition-colors"
            title="Next Month"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="border border-slate-100 rounded-2xl overflow-hidden bg-white shadow-sm">
        {/* Days of Week Header */}
        <div className="grid grid-cols-7 bg-slate-50 border-b border-slate-100 text-center py-2.5">
          {DAYS_OF_WEEK.map(day => (
            <span key={day} className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              {day}
            </span>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 divide-x divide-y divide-slate-100 bg-slate-50/20">
          {calendarCells.map((cell, idx) => {
            const hasLog = cell.dateString ? recordsMap.get(cell.dateString) : null;
            const isSelectedForm = cell.dateString === selectedFormDate;
            const isTodayCell = cell.dateString === '2026-06-28'; // Mock context date
            const compOffCheck = cell.dateString ? isDateHolidayOrCompOffDay(cell.dateString, holidays) : { isCompOff: false, reason: '' };

            return (
              <div
                key={idx}
                className={`min-h-[72px] sm:min-h-[85px] p-1.5 flex flex-col justify-between transition-all relative ${
                  !cell.isCurrentMonth 
                    ? 'bg-slate-50/50' 
                    : compOffCheck.isCompOff 
                    ? 'bg-purple-50/15 hover:bg-purple-50/30' 
                    : 'bg-white hover:bg-slate-50/30'
                } ${isSelectedForm ? 'ring-2 ring-indigo-500 ring-inset z-10 bg-indigo-50/10' : ''}`}
              >
                {/* Cell Header: Day Number and Status Dot */}
                <div className="flex items-center justify-between">
                  {cell.dayNumber ? (
                    <div className="flex items-center gap-1 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => cell.dateString && onDateSelect(cell.dateString)}
                        className={`h-6 w-6 text-[11px] font-bold rounded-full flex items-center justify-center transition-all cursor-pointer flex-shrink-0 ${
                          isTodayCell 
                            ? 'bg-indigo-600 text-white shadow-md' 
                            : isSelectedForm 
                            ? 'bg-indigo-100 text-indigo-700' 
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                        title="Set as entry logging date"
                      >
                        {cell.dayNumber}
                      </button>
                      
                      {compOffCheck.isCompOff && (
                        <span 
                          className="px-1 py-0.5 text-[7px] font-extrabold bg-purple-50 text-purple-700 border border-purple-100 rounded select-none truncate max-w-[50px] tracking-tight uppercase"
                          title={compOffCheck.reason}
                        >
                          {compOffCheck.reason.includes('Holiday') ? 'HOLIDAY' : compOffCheck.reason}
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="h-6 w-6" />
                  )}

                  {/* Status Indicator */}
                  {hasLog && (
                    <span className={`h-2 w-2 rounded-full ${
                      hasLog.status === 'approved' 
                        ? 'bg-emerald-500 animate-pulse' 
                        : hasLog.status === 'rejected'
                        ? 'bg-rose-500' 
                        : 'bg-amber-500'
                    }`} />
                  )}
                </div>

                {/* Cell Body: Attendance Badge/Button */}
                <div className="mt-2">
                  {cell.dateString ? (
                    hasLog ? (
                      <button
                        type="button"
                        onClick={() => setActiveDetailRecord(hasLog)}
                        className={`w-full text-left p-1 rounded-lg border text-[9px] font-bold cursor-pointer transition-all ${
                          hasLog.status === 'approved'
                            ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-100 text-emerald-800'
                            : hasLog.status === 'rejected'
                            ? 'bg-rose-50 hover:bg-rose-100 border-rose-100 text-rose-800'
                            : 'bg-amber-50 hover:bg-amber-100 border-amber-100 text-amber-800'
                        }`}
                      >
                        <div className="truncate font-mono flex items-center justify-between gap-0.5">
                          <span>{hasLog.clockIn}-{hasLog.clockOut}</span>
                          <span className={`px-0.5 text-[6px] font-black rounded tracking-tighter ${
                            (hasLog.attendanceType || 'Present') === 'Present'
                              ? 'bg-emerald-100 text-emerald-800'
                              : (hasLog.attendanceType || 'Present') === 'PL'
                              ? 'bg-indigo-100 text-indigo-800'
                              : (hasLog.attendanceType || 'Present') === 'CL'
                              ? 'bg-amber-100 text-amber-800'
                              : (hasLog.attendanceType || 'Present') === 'C-OFF'
                              ? 'bg-purple-100 text-purple-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}>
                            {hasLog.attendanceType || 'Present'}
                          </span>
                        </div>
                        <div className="font-semibold text-[8px] opacity-80 mt-0.5 truncate">
                          {hasLog.hoursWorked} hrs · {(hasLog.siteName || 'Remote').split(' ')[0]}
                        </div>
                      </button>
                    ) : cell.isCurrentMonth ? (
                      <button
                        type="button"
                        onClick={() => onDateSelect(cell.dateString!)}
                        className="w-full py-1 border border-dashed border-slate-200 hover:border-indigo-400 text-slate-300 hover:text-indigo-600 rounded-lg text-[9px] font-bold cursor-pointer transition-all flex items-center justify-center gap-0.5"
                      >
                        <PlusCircle className="h-2.5 w-2.5" />
                        Log
                      </button>
                    ) : null
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detail Popup Panel (Modal) */}
      <AnimatePresence>
        {activeDetailRecord && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => { setActiveDetailRecord(null); setIsEditing(false); }}
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xl max-w-md w-full space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              {isEditing ? (
                <div className="space-y-4 text-left">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
                    <span className="text-xs font-black text-indigo-900 uppercase tracking-wider flex items-center gap-1">
                      <Edit2 className="h-3 w-3 text-indigo-500" /> Correct Pending Entry ({activeDetailRecord.id})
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
                        className="block w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:ring-1 focus:ring-indigo-500 font-semibold text-slate-700"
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
                        className="block w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:ring-1 focus:ring-indigo-500 font-semibold text-slate-700 cursor-pointer"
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
                          className="block w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:ring-1 focus:ring-indigo-500 font-semibold font-mono text-slate-700"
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
                          className="block w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:ring-1 focus:ring-indigo-500 font-semibold font-mono text-slate-700"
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
                            className="block w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:ring-1 focus:ring-indigo-500 font-semibold text-slate-700"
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

                  {/* Save/Cancel actions */}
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
                      onClick={() => handleSaveEdit(activeDetailRecord)}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-[11px] font-bold text-white rounded-lg flex items-center gap-1 cursor-pointer transition-colors shadow-sm"
                    >
                      <Save className="h-3 w-3" /> Save Changes
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2 text-left">
                      <span className="text-sm font-bold text-slate-800 font-mono">
                        {activeDetailRecord.date}
                      </span>
                      <span className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wide ${
                        activeDetailRecord.status === 'approved' 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                          : activeDetailRecord.status === 'rejected'
                          ? 'bg-rose-50 text-rose-700 border border-rose-100'
                          : 'bg-amber-50 text-amber-700 border border-amber-100'
                      }`}>
                        {activeDetailRecord.status}
                      </span>

                      <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[9px] font-extrabold uppercase tracking-wide border ${
                        (activeDetailRecord.attendanceType || 'Present') === 'Present'
                          ? 'bg-emerald-50/80 text-emerald-800 border-emerald-200'
                          : (activeDetailRecord.attendanceType || 'Present') === 'PL'
                          ? 'bg-indigo-50/80 text-indigo-800 border-indigo-200'
                          : (activeDetailRecord.attendanceType || 'Present') === 'CL'
                          ? 'bg-amber-50/80 text-amber-800 border-amber-200'
                          : (activeDetailRecord.attendanceType || 'Present') === 'C-OFF'
                          ? 'bg-purple-50/80 text-purple-800 border-purple-200'
                          : 'bg-blue-50/80 text-blue-800 border-blue-200'
                      }`}>
                        {activeDetailRecord.attendanceType || 'Present'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => { setActiveDetailRecord(null); setIsEditing(false); }}
                      className="p-1 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
                    >
                      <XCircle className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs text-left">
                    <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Clock Times</span>
                      <span className="font-bold text-slate-700 mt-0.5 flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-indigo-600" />
                        {activeDetailRecord.clockIn} - {activeDetailRecord.clockOut}
                      </span>
                    </div>
                    <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Duration</span>
                      <span className="font-bold text-indigo-600 mt-0.5 font-mono">
                        {activeDetailRecord.hoursWorked} hours worked
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1 text-xs text-left">
                    <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Location / Office</span>
                    <span className="inline-flex items-center gap-1.5 px-2 py-1 bg-indigo-50 text-indigo-700 font-semibold rounded-lg border border-indigo-100">
                      📍 {activeDetailRecord.siteName || 'Remote'}
                    </span>
                  </div>

                  <div className="space-y-1 text-xs bg-slate-50 p-3 rounded-xl border border-slate-100 text-left">
                    <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Your Check-In Note</span>
                    <p className="text-slate-600 italic">"{activeDetailRecord.notes}"</p>
                  </div>

                  {activeDetailRecord.status !== 'pending' && (
                    <div className={`p-3 rounded-xl text-xs space-y-1 border text-left ${
                      activeDetailRecord.status === 'approved' 
                        ? 'bg-emerald-50/50 border-emerald-100 text-emerald-800' 
                        : 'bg-rose-50/50 border-rose-100 text-rose-800'
                    }`}>
                      <span className="block text-[9px] font-bold uppercase tracking-wider">Supervisor Decision & Comments</span>
                      <p className="font-semibold italic">
                        {activeDetailRecord.adminComment || 'Decided with no additional remarks.'}
                      </p>
                    </div>
                  )}

                  <div className="flex gap-2">
                    {activeDetailRecord.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => handleStartEdit(activeDetailRecord)}
                        className="flex-1 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-xl cursor-pointer transition-colors flex items-center justify-center gap-1 border border-indigo-100 shadow-xs"
                      >
                        <Edit2 className="h-3 w-3" /> Correct Date & Time
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => { setActiveDetailRecord(null); setIsEditing(false); }}
                      className={`${activeDetailRecord.status === 'pending' ? 'px-4' : 'w-full'} py-2 bg-slate-900 text-white font-bold text-xs rounded-xl hover:bg-slate-800 cursor-pointer transition-colors`}
                    >
                      Close Details
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Legend Card */}
      <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-[10px] text-slate-500 flex flex-wrap gap-x-4 gap-y-2 items-center justify-between font-mono">
        <span className="font-bold text-slate-400">LEGEND:</span>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
          <span>Approved</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-amber-500"></span>
          <span>Pending Supervision</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-rose-500"></span>
          <span>Rejected / Action Needed</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-indigo-600"></span>
          <span>Today (June 28)</span>
        </div>
      </div>
    </div>
  );
}
