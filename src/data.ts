import { User, AttendanceRecord, Holiday } from './types';

// Predefined set of users
export const INITIAL_USERS: User[] = [
  {
    id: 'EMP001',
    name: 'Sarah Jenkins',
    email: 'sarah.j@company.com',
    role: 'employee',
    password: 'emp123',
    department: 'Engineering',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    mobile: '+1 (555) 123-4567'
  },
  {
    id: 'EMP002',
    name: 'Michael Chen',
    email: 'michael.c@company.com',
    role: 'employee',
    password: 'emp123',
    department: 'Product Management',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    mobile: '+1 (555) 234-5678'
  },
  {
    id: 'EMP003',
    name: 'Elena Rostova',
    email: 'elena.r@company.com',
    role: 'employee',
    password: 'emp123',
    department: 'Design Studio',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
    mobile: '+1 (555) 345-6789'
  },
  {
    id: 'EMP004',
    name: 'David Kojo',
    email: 'david.k@company.com',
    role: 'employee',
    password: 'emp123',
    department: 'Marketing & Ops',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    mobile: '+1 (555) 456-7890'
  },
  {
    id: 'admin',
    name: 'System Admin',
    email: 'admin@company.com',
    role: 'admin',
    password: 'admin123',
    department: 'Operations',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
    mobile: '+1 (555) 987-6543'
  }
];

// Seed attendance records for past days (June 20 - June 28, 2026)
export const INITIAL_ATTENDANCE: AttendanceRecord[] = [
  // Sarah Jenkins (EMP001)
  {
    id: 'REC001',
    employeeId: 'EMP001',
    employeeName: 'Sarah Jenkins',
    department: 'Engineering',
    date: '2026-06-22',
    clockIn: '08:55',
    clockOut: '17:30',
    status: 'approved',
    notes: 'Regular office day, finished sprinting tasks.',
    siteName: 'Main Headquarters',
    hoursWorked: 8.58,
    adminComment: 'Thanks for finishing the sprint on time!'
  },
  {
    id: 'REC002',
    employeeId: 'EMP001',
    employeeName: 'Sarah Jenkins',
    department: 'Engineering',
    date: '2026-06-23',
    clockIn: '09:02',
    clockOut: '18:15',
    status: 'approved',
    notes: 'Deploying the beta release.',
    siteName: 'Main Headquarters',
    hoursWorked: 9.22,
    adminComment: 'Great work on the release deployment.'
  },
  {
    id: 'REC003',
    employeeId: 'EMP001',
    employeeName: 'Sarah Jenkins',
    department: 'Engineering',
    date: '2026-06-24',
    clockIn: '08:48',
    clockOut: '17:05',
    status: 'approved',
    notes: 'Working from home today.',
    siteName: 'Remote Work',
    hoursWorked: 8.28,
    adminComment: 'Approved.'
  },
  {
    id: 'REC004',
    employeeId: 'EMP001',
    employeeName: 'Sarah Jenkins',
    department: 'Engineering',
    date: '2026-06-25',
    clockIn: '09:15',
    clockOut: '17:45',
    status: 'approved',
    notes: 'In-office planning session.',
    siteName: 'Main Headquarters',
    hoursWorked: 8.5,
    adminComment: 'Approved.'
  },
  {
    id: 'REC005',
    employeeId: 'EMP001',
    employeeName: 'Sarah Jenkins',
    department: 'Engineering',
    date: '2026-06-26',
    clockIn: '10:30',
    clockOut: '19:00',
    status: 'pending',
    notes: 'Late clock-in due to dentist appointment.',
    siteName: 'Main Headquarters',
    hoursWorked: 8.5,
    adminComment: ''
  },
  {
    id: 'REC006',
    employeeId: 'EMP001',
    employeeName: 'Sarah Jenkins',
    department: 'Engineering',
    date: '2026-06-27',
    clockIn: '09:00',
    clockOut: '17:00',
    status: 'rejected',
    notes: 'Weekend server migration check.',
    siteName: 'Secondary Hub',
    hoursWorked: 8.0,
    adminComment: 'Please note weekend work needs pre-approval from team leads.'
  },

  // Michael Chen (EMP002)
  {
    id: 'REC007',
    employeeId: 'EMP002',
    employeeName: 'Michael Chen',
    department: 'Product Management',
    date: '2026-06-22',
    clockIn: '09:10',
    clockOut: '18:00',
    status: 'approved',
    notes: 'User testing interviews.',
    siteName: 'Main Headquarters',
    hoursWorked: 8.83,
    adminComment: 'Approved.'
  },
  {
    id: 'REC008',
    employeeId: 'EMP002',
    employeeName: 'Michael Chen',
    department: 'Product Management',
    date: '2026-06-23',
    clockIn: '08:58',
    clockOut: '17:40',
    status: 'approved',
    notes: 'Reviewing design specs.',
    siteName: 'Main Headquarters',
    hoursWorked: 8.7,
    adminComment: 'Approved.'
  },
  {
    id: 'REC009',
    employeeId: 'EMP002',
    employeeName: 'Michael Chen',
    department: 'Product Management',
    date: '2026-06-24',
    clockIn: '09:00',
    clockOut: '17:30',
    status: 'approved',
    notes: 'Product sync with sales team.',
    siteName: 'Secondary Hub',
    hoursWorked: 8.5,
    adminComment: 'Approved.'
  },
  {
    id: 'REC010',
    employeeId: 'EMP002',
    employeeName: 'Michael Chen',
    department: 'Product Management',
    date: '2026-06-25',
    clockIn: '09:30',
    clockOut: '18:30',
    status: 'approved',
    notes: 'Prioritizing backlog.',
    siteName: 'Remote Work',
    hoursWorked: 9.0,
    adminComment: 'Approved.'
  },
  {
    id: 'REC011',
    employeeId: 'EMP002',
    employeeName: 'Michael Chen',
    department: 'Product Management',
    date: '2026-06-26',
    clockIn: '09:05',
    clockOut: '17:50',
    status: 'pending',
    notes: 'End of week product review.',
    siteName: 'Main Headquarters',
    hoursWorked: 8.75,
    adminComment: ''
  },

  // Elena Rostova (EMP003)
  {
    id: 'REC012',
    employeeId: 'EMP003',
    employeeName: 'Elena Rostova',
    department: 'Design Studio',
    date: '2026-06-22',
    clockIn: '09:30',
    clockOut: '18:00',
    status: 'approved',
    notes: 'Creating components for design system.',
    siteName: 'Secondary Hub',
    hoursWorked: 8.5,
    adminComment: 'Excellent work.'
  },
  {
    id: 'REC013',
    employeeId: 'EMP003',
    employeeName: 'Elena Rostova',
    department: 'Design Studio',
    date: '2026-06-23',
    clockIn: '10:00',
    clockOut: '17:30',
    status: 'approved',
    notes: 'Briefing engineering on UI guidelines.',
    siteName: 'Main Headquarters',
    hoursWorked: 7.5,
    adminComment: 'Approved.'
  },
  {
    id: 'REC014',
    employeeId: 'EMP003',
    employeeName: 'Elena Rostova',
    department: 'Design Studio',
    date: '2026-06-24',
    clockIn: '09:45',
    clockOut: '18:30',
    status: 'approved',
    notes: 'Figma review with client stakeholders.',
    siteName: 'Remote Work',
    hoursWorked: 8.75,
    adminComment: 'Approved.'
  },
  {
    id: 'REC015',
    employeeId: 'EMP003',
    employeeName: 'Elena Rostova',
    department: 'Design Studio',
    date: '2026-06-25',
    clockIn: '09:30',
    clockOut: '18:15',
    status: 'approved',
    notes: 'Logo iteration variants.',
    siteName: 'Secondary Hub',
    hoursWorked: 8.75,
    adminComment: 'Approved.'
  },
  {
    id: 'REC016',
    employeeId: 'EMP003',
    employeeName: 'Elena Rostova',
    department: 'Design Studio',
    date: '2026-06-26',
    clockIn: '09:30',
    clockOut: '17:30',
    status: 'pending',
    notes: 'Weekly portfolio export.',
    siteName: 'Remote Work',
    hoursWorked: 8.0,
    adminComment: ''
  },

  // David Kojo (EMP004)
  {
    id: 'REC017',
    employeeId: 'EMP004',
    employeeName: 'David Kojo',
    department: 'Marketing & Ops',
    date: '2026-06-22',
    clockIn: '08:30',
    clockOut: '17:30',
    status: 'approved',
    notes: 'Email marketing campaign analysis.',
    siteName: 'Main Headquarters',
    hoursWorked: 9.0,
    adminComment: 'Great data report David!'
  },
  {
    id: 'REC018',
    employeeId: 'EMP004',
    employeeName: 'David Kojo',
    department: 'Marketing & Ops',
    date: '2026-06-23',
    clockIn: '08:40',
    clockOut: '17:20',
    status: 'approved',
    notes: 'Competitor social media audits.',
    siteName: 'Main Headquarters',
    hoursWorked: 8.67,
    adminComment: 'Approved.'
  },
  {
    id: 'REC019',
    employeeId: 'EMP004',
    employeeName: 'David Kojo',
    department: 'Marketing & Ops',
    date: '2026-06-24',
    clockIn: '08:45',
    clockOut: '17:45',
    status: 'approved',
    notes: 'Briefing agency copywriters.',
    siteName: 'Secondary Hub',
    hoursWorked: 9.0,
    adminComment: 'Approved.'
  },
  {
    id: 'REC020',
    employeeId: 'EMP004',
    employeeName: 'David Kojo',
    department: 'Marketing & Ops',
    date: '2026-06-25',
    clockIn: '08:50',
    clockOut: '18:00',
    status: 'approved',
    notes: 'Setting up Google Ads copy tests.',
    siteName: 'Main Headquarters',
    hoursWorked: 9.17,
    adminComment: 'Approved.'
  },
  {
    id: 'REC021',
    employeeId: 'EMP004',
    employeeName: 'David Kojo',
    department: 'Marketing & Ops',
    date: '2026-06-26',
    clockIn: '08:30',
    clockOut: '17:00',
    status: 'pending',
    notes: 'Summarizing marketing stats for June.',
    siteName: 'Remote Work',
    hoursWorked: 8.5,
    adminComment: ''
  }
];

// Helper functions for Local Storage
const USERS_KEY = 'attendance_app_users';
const ATTENDANCE_KEY = 'attendance_app_records';
const HOLIDAYS_KEY = 'attendance_app_holidays';

export const INITIAL_HOLIDAYS: Holiday[] = [
  { id: 'h1', name: 'New Year\'s Day', date: '2026-01-01' },
  { id: 'h2', name: 'Midsummer Holiday', date: '2026-06-24' },
  { id: 'h3', name: 'Independence Day', date: '2026-07-04' },
  { id: 'h4', name: 'Christmas Day', date: '2026-12-25' }
];

export function getSavedHolidays(): Holiday[] {
  const data = localStorage.getItem(HOLIDAYS_KEY);
  if (!data) {
    localStorage.setItem(HOLIDAYS_KEY, JSON.stringify(INITIAL_HOLIDAYS));
    return INITIAL_HOLIDAYS;
  }
  try {
    return JSON.parse(data);
  } catch (err) {
    return INITIAL_HOLIDAYS;
  }
}

export function saveHolidays(holidays: Holiday[]): void {
  localStorage.setItem(HOLIDAYS_KEY, JSON.stringify(holidays));
}

export function isDateHolidayOrCompOffDay(dateStr: string, holidays: Holiday[]): { isCompOff: boolean, reason: string } {
  if (!dateStr) return { isCompOff: false, reason: '' };
  
  // Check if date is in holiday list
  const holiday = holidays.find(h => h.date === dateStr);
  if (holiday) {
    return { isCompOff: true, reason: `Holiday (${holiday.name})` };
  }
  
  // Parse date safely
  const parts = dateStr.split('-');
  if (parts.length !== 3) return { isCompOff: false, reason: '' };
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1; // 0-indexed
  const day = parseInt(parts[2], 10);
  
  const date = new Date(year, month, day);
  const dayOfWeek = date.getDay(); // 0 = Sunday, 6 = Saturday
  
  if (dayOfWeek === 0) {
    return { isCompOff: true, reason: 'Sunday' };
  }
  
  if (dayOfWeek === 6) {
    // Find all Saturdays in this month
    const saturdays: number[] = [];
    const tempDate = new Date(year, month, 1);
    while (tempDate.getMonth() === month) {
      if (tempDate.getDay() === 6) {
        saturdays.push(tempDate.getDate());
      }
      tempDate.setDate(tempDate.getDate() + 1);
    }
    
    const satIndex = saturdays.indexOf(day); // 0 = 1st, 1 = 2nd, 2 = 3rd, etc.
    if (satIndex === 1) {
      return { isCompOff: true, reason: '2nd Saturday' };
    }
    if (satIndex === 2) {
      return { isCompOff: true, reason: '3rd Saturday' };
    }
  }
  
  return { isCompOff: false, reason: '' };
}

export function getSavedUsers(): User[] {
  const data = localStorage.getItem(USERS_KEY);
  if (!data) {
    localStorage.setItem(USERS_KEY, JSON.stringify(INITIAL_USERS));
    return INITIAL_USERS;
  }
  return JSON.parse(data);
}

export function saveUsers(users: User[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getSavedAttendance(): AttendanceRecord[] {
  const data = localStorage.getItem(ATTENDANCE_KEY);
  if (!data) {
    localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(INITIAL_ATTENDANCE));
    return INITIAL_ATTENDANCE;
  }
  return JSON.parse(data);
}

export function saveAttendance(records: AttendanceRecord[]): void {
  localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(records));
}

// Format duration from HH:MM to decimal hours (e.g. "08:30" and "17:30" -> 9.0)
export function calculateHours(inTime: string, outTime: string): number {
  if (!inTime || !outTime) return 0;
  
  const [inH, inM] = inTime.split(':').map(Number);
  const [outH, outM] = outTime.split(':').map(Number);
  
  let inMinutes = inH * 60 + inM;
  let outMinutes = outH * 60 + outM;
  
  if (outMinutes < inMinutes) {
    // If it crosses midnight
    outMinutes += 24 * 60;
  }
  
  const diffMinutes = outMinutes - inMinutes;
  return Math.round((diffMinutes / 60) * 100) / 100;
}
