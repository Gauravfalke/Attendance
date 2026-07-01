export type Role = 'employee' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  password?: string; // used for verification
  department?: string;
  avatar?: string;
  mobile?: string;
}

export type AttendanceStatus = 'pending' | 'approved' | 'rejected';

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  date: string; // YYYY-MM-DD
  clockIn: string; // HH:MM
  clockOut: string; // HH:MM (empty string if not clocked out)
  status: AttendanceStatus;
  notes: string;
  siteName: string; // e.g., 'Main Headquarters', 'Secondary Office', 'Remote'
  attendanceType?: 'Present' | 'PL' | 'CL' | 'C-OFF' | 'TRAVALING';
  adminComment?: string;
  hoursWorked: number | null; // calculated when clocked out
}

export interface AttendanceStats {
  totalEmployees: number;
  presentToday: number;
  pendingApprovals: number;
  averageHours: number;
}

export interface Holiday {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
}

