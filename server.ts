import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), 'db.json');

// Body parsing with support for large datasets (e.g. photos)
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ limit: '15mb', extended: true }));

// Default Seed Data
const INITIAL_USERS = [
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

const INITIAL_ATTENDANCE = [
  {
    id: 'REC001',
    employeeId: 'EMP001',
    employeeName: 'Sarah Jenkins',
    department: 'Engineering',
    date: '2026-06-22',
    clockIn: '08:58',
    clockOut: '17:35',
    status: 'approved',
    attendanceType: 'Present',
    notes: 'Arrived early to review server deployment.',
    siteName: 'Main Office',
    hoursWorked: 8.62,
    adminComment: 'Great work reviewing the checklist.'
  },
  {
    id: 'REC002',
    employeeId: 'EMP002',
    employeeName: 'Michael Chen',
    department: 'Product Management',
    date: '2026-06-22',
    clockIn: '09:15',
    clockOut: '18:02',
    status: 'approved',
    attendanceType: 'Present',
    notes: 'Scrum meeting coordination with offshore team.',
    siteName: 'Main Office',
    hoursWorked: 8.78,
    adminComment: ''
  },
  {
    id: 'REC003',
    employeeId: 'EMP003',
    employeeName: 'Elena Rostova',
    department: 'Design Studio',
    date: '2026-06-22',
    clockIn: '10:00',
    clockOut: '19:15',
    status: 'approved',
    attendanceType: 'Present',
    notes: 'Figma prototypes and feedback cycles.',
    siteName: 'Remote Work',
    hoursWorked: 9.25,
    adminComment: ''
  },
  {
    id: 'REC004',
    employeeId: 'EMP001',
    employeeName: 'Sarah Jenkins',
    department: 'Engineering',
    date: '2026-06-23',
    clockIn: '09:02',
    clockOut: '18:10',
    status: 'approved',
    attendanceType: 'Present',
    notes: 'Debugging latency bottlenecks in client app.',
    siteName: 'Main Office',
    hoursWorked: 9.13,
    adminComment: ''
  }
];

const INITIAL_HOLIDAYS = [
  { id: 'h1', name: "New Year's Day", date: '2026-01-01' },
  { id: 'h2', name: 'Midsummer Holiday', date: '2026-06-24' },
  { id: 'h3', name: 'Independence Day', date: '2026-07-04' },
  { id: 'h4', name: 'Christmas Day', date: '2026-12-25' }
];

// Read state helper
function readDB() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const defaultState = {
        users: INITIAL_USERS,
        attendanceRecords: INITIAL_ATTENDANCE,
        holidays: INITIAL_HOLIDAYS
      };
      fs.writeFileSync(DB_FILE, JSON.stringify(defaultState, null, 2), 'utf-8');
      return defaultState;
    }
    const content = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    console.error('Error reading/initializing server db.json:', error);
    return {
      users: INITIAL_USERS,
      attendanceRecords: INITIAL_ATTENDANCE,
      holidays: INITIAL_HOLIDAYS
    };
  }
}

// Write state helper
function writeDB(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error('Error writing to server db.json:', error);
    return false;
  }
}

// API: Get entire state
app.get('/api/state', (req, res) => {
  const state = readDB();
  res.json(state);
});

// API: Save state updates
app.post('/api/state', (req, res) => {
  const currentState = readDB();
  const { users, attendanceRecords, holidays } = req.body;
  
  const updatedState = {
    users: users !== undefined ? users : currentState.users,
    attendanceRecords: attendanceRecords !== undefined ? attendanceRecords : currentState.attendanceRecords,
    holidays: holidays !== undefined ? holidays : currentState.holidays
  };

  const success = writeDB(updatedState);
  if (success) {
    res.json({ success: true, state: updatedState });
  } else {
    res.status(500).json({ error: 'Failed to write state on the server' });
  }
});

// API: Show raw server data (direct raw endpoint requested by the user!)
app.get('/api/raw-data', (req, res) => {
  try {
    if (!fs.existsSync(DB_FILE)) {
      readDB(); // Seed it
    }
    const content = fs.readFileSync(DB_FILE, 'utf-8');
    res.header('Content-Type', 'application/json');
    res.send(content);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to read raw server database', message: err.message });
  }
});

// Setup Vite Dev server or production build
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Full-Stack Server] Running on http://localhost:${PORT}`);
  });
}

startServer();
