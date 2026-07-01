import { useState, useEffect } from 'react';
import { User, AttendanceRecord, Holiday } from './types';
import { getSavedAttendance, saveAttendance, getSavedUsers, saveUsers, getSavedHolidays, saveHolidays, isDateHolidayOrCompOffDay } from './data';
import LoginView from './components/LoginView';
import EmployeeDashboard from './components/EmployeeDashboard';
import AdminDashboard from './components/AdminDashboard';
import { motion, AnimatePresence } from 'motion/react';

const SESSION_KEY = 'attendance_app_current_user';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [isInitializing, setIsInitializing] = useState(true);

  // Synchronize state changes to the server and local fallback
  const syncWithServer = (updatedUsers?: User[], updatedAttendance?: AttendanceRecord[], updatedHolidays?: Holiday[]) => {
    // Save to local storage as fallback
    if (updatedUsers !== undefined) saveUsers(updatedUsers);
    if (updatedAttendance !== undefined) saveAttendance(updatedAttendance);
    if (updatedHolidays !== undefined) saveHolidays(updatedHolidays);

    // POST updates to the server
    fetch('/api/state', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        users: updatedUsers,
        attendanceRecords: updatedAttendance,
        holidays: updatedHolidays
      })
    })
    .then(res => {
      if (!res.ok) throw new Error('Failed to update server state');
      return res.json();
    })
    .then(() => {
      console.log('Successfully synchronized with full-stack server db.json');
    })
    .catch(err => {
      console.error('Server sync failed, cached locally:', err);
    });
  };

  // Load user session, users list and logs on mount
  useEffect(() => {
    const savedUser = localStorage.getItem(SESSION_KEY);
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (err) {
        console.error('Failed to parse saved user session', err);
      }
    }

    // Try fetching state from server
    fetch('/api/state')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch from server');
        return res.json();
      })
      .then((data) => {
        if (data.users) {
          setUsers(data.users);
          saveUsers(data.users);
        }
        if (data.attendanceRecords) {
          setAttendanceRecords(data.attendanceRecords);
          saveAttendance(data.attendanceRecords);
        }
        if (data.holidays) {
          setHolidays(data.holidays);
          saveHolidays(data.holidays);
        }
      })
      .catch((err) => {
        console.error('Could not sync with server, using local database as fallback:', err);
        // Fallback to local storage if server is offline
        setUsers(getSavedUsers());
        setAttendanceRecords(getSavedAttendance());
        setHolidays(getSavedHolidays());
      })
      .finally(() => {
        setIsInitializing(false);
      });
  }, []);

  const handleAddHoliday = (newHoliday: Holiday) => {
    const updated = [...holidays, newHoliday];
    setHolidays(updated);
    syncWithServer(undefined, undefined, updated);
  };

  const handleDeleteHoliday = (holidayId: string) => {
    const updated = holidays.filter(h => h.id !== holidayId);
    setHolidays(updated);
    syncWithServer(undefined, undefined, updated);
  };

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem(SESSION_KEY);
  };

  // Add a new user (employee or admin)
  const handleAddUser = (newUser: User) => {
    const updated = [...users, newUser];
    setUsers(updated);
    syncWithServer(updated, undefined, undefined);
  };

  // Update an existing user's details
  const handleUpdateUser = (updatedUser: User) => {
    const updated = users.map((u) => (u.id === updatedUser.id ? updatedUser : u));
    setUsers(updated);
    syncWithServer(updated, undefined, undefined);

    // If the updated user is currently logged in, update their session too
    if (currentUser && currentUser.id === updatedUser.id) {
      setCurrentUser(updatedUser);
      localStorage.setItem(SESSION_KEY, JSON.stringify(updatedUser));
    }
  };

  // Delete a user
  const handleDeleteUser = (userId: string) => {
    const updated = users.filter((u) => u.id !== userId);
    setUsers(updated);
    syncWithServer(updated, undefined, undefined);
  };

  // Clear all employee attendance logs
  const handleClearAllAttendance = () => {
    setAttendanceRecords([]);
    syncWithServer(undefined, [], undefined);
  };

  // Clear all registered employees (except the currently logged in admin user)
  const handleClearAllEmployees = () => {
    let updated: User[] = [];
    if (currentUser) {
      updated = users.filter((u) => u.id === currentUser.id);
    } else {
      updated = users.filter((u) => u.role === 'admin');
    }
    setUsers(updated);
    syncWithServer(updated, undefined, undefined);
  };

  // Helper to automatically convert 'Present' / 'TRAVALING' / undefined to 'C-OFF' on holidays/weekends
  const applyHolidayCompOffRule = (record: AttendanceRecord): AttendanceRecord => {
    const check = isDateHolidayOrCompOffDay(record.date, holidays);
    if (check.isCompOff && (record.attendanceType === 'Present' || record.attendanceType === 'TRAVALING' || !record.attendanceType)) {
      const label = `Auto-converted to C-OFF: ${check.reason}`;
      const updatedNotes = record.notes 
        ? (record.notes.includes('Auto-converted to C-OFF') ? record.notes : `${record.notes} (${label})`)
        : label;
      return {
        ...record,
        attendanceType: 'C-OFF',
        notes: updatedNotes
      };
    }
    return record;
  };

  // Add a new attendance record
  const handleAddRecord = (record: AttendanceRecord) => {
    const processed = applyHolidayCompOffRule(record);
    const updated = [processed, ...attendanceRecords];
    setAttendanceRecords(updated);
    syncWithServer(undefined, updated, undefined);
  };

  // Update an existing attendance record
  const handleUpdateRecord = (updatedRecord: AttendanceRecord) => {
    const processed = applyHolidayCompOffRule(updatedRecord);
    const updated = attendanceRecords.map((r) => (r.id === processed.id ? processed : r));
    setAttendanceRecords(updated);
    syncWithServer(undefined, updated, undefined);
  };

  // Approve a record
  const handleApproveRecord = (id: string, adminComment: string) => {
    const updated = attendanceRecords.map((r) => {
      if (r.id === id) {
        return {
          ...r,
          status: 'approved' as const,
          adminComment: adminComment || 'Approved.'
        };
      }
      return r;
    });
    setAttendanceRecords(updated);
    syncWithServer(undefined, updated, undefined);
  };

  // Reject a record
  const handleRejectRecord = (id: string, adminComment: string) => {
    const updated = attendanceRecords.map((r) => {
      if (r.id === id) {
        return {
          ...r,
          status: 'rejected' as const,
          adminComment: adminComment || 'Rejected.'
        };
      }
      return r;
    });
    setAttendanceRecords(updated);
    syncWithServer(undefined, updated, undefined);
  };

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center">
        <div className="h-10 w-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-slate-400 mt-4 font-semibold tracking-wider uppercase animate-pulse">
          Loading Ledger System...
        </p>
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      {!currentUser ? (
        <motion.div
          key="login"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <LoginView onLoginSuccess={handleLoginSuccess} users={users} />
        </motion.div>
      ) : currentUser.role === 'admin' ? (
        <motion.div
          key="admin"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <AdminDashboard
            currentUser={currentUser}
            onLogout={handleLogout}
            attendanceRecords={attendanceRecords}
            onApproveRecord={handleApproveRecord}
            onRejectRecord={handleRejectRecord}
            onUpdateRecord={handleUpdateRecord}
            users={users}
            onAddUser={handleAddUser}
            onUpdateUser={handleUpdateUser}
            onDeleteUser={handleDeleteUser}
            holidays={holidays}
            onAddHoliday={handleAddHoliday}
            onDeleteHoliday={handleDeleteHoliday}
            onClearAllAttendance={handleClearAllAttendance}
            onClearAllEmployees={handleClearAllEmployees}
          />
        </motion.div>
      ) : (
        <motion.div
          key="employee"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <EmployeeDashboard
            currentUser={currentUser}
            onLogout={handleLogout}
            attendanceRecords={attendanceRecords}
            onAddRecord={handleAddRecord}
            onUpdateRecord={handleUpdateRecord}
            onUpdateUser={handleUpdateUser}
            holidays={holidays}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
