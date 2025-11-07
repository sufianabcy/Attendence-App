import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppShell from './components/AppShell';
import FacultySubmit from './components/FacultySubmit';
import CoordinatorView from './components/CoordinatorView';
import StudentAttendance from './components/StudentAttendance';

function RequireAuth({ children }) {
  const token = localStorage.getItem('roleToken');
  return token ? children : <Navigate to="/login" replace />;
}

function Login() {
  const setRole = (role) => {
    localStorage.setItem('roleToken', role);
    // ensure some default student id for demo
    if (role === 'student') localStorage.setItem('currentStudentId', 'S1001');
    window.location.href = role === 'student' ? '/student/my-attendance' : role === 'faculty' ? '/faculty/submit' : '/coordinator/courses';
  };
  return (
    <div style={{ padding: 24 }}>
      <h2>Mock Login</h2>
      <p>Choose a role to continue (mock)</p>
      <div style={{ display: 'flex', gap: 12 }}>
        <button onClick={() => setRole('faculty')}>Sign in as Faculty</button>
        <button onClick={() => setRole('coordinator')}>Sign in as Coordinator</button>
        <button onClick={() => setRole('student')}>Sign in as Student</button>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<div style={{ padding: 16 }}>Dashboard (demo)</div>} />
          <Route path="/login" element={<Login />} />
          <Route path="/faculty/submit" element={<RequireAuth><FacultySubmit /></RequireAuth>} />
          <Route path="/coordinator/courses" element={<RequireAuth><CoordinatorView /></RequireAuth>} />
          <Route path="/student/my-attendance" element={<RequireAuth><StudentAttendance /></RequireAuth>} />
          <Route path="*" element={<div style={{ padding: 16 }}>Not found</div>} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
}