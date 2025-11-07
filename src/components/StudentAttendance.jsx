import React, { useEffect, useMemo, useState } from 'react';
import Typography from '@mui/material/Typography';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import CircularProgress from '@mui/material/CircularProgress';
import { ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { summarizeStudentCourseAttendance } from '../utils/attendance';

const COLORS = {
  Present: '#2e7d32',
  Late: '#f57f17',
  Absent: '#d32f2f',
  Excused: '#8884d8'
};

export default function StudentAttendance() {
  const [courses, setCourses] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const studentId = localStorage.getItem('currentStudentId') || 'S001'; // use S001 from sample JSON

  // --- Load JSON files from /public folder ---
  useEffect(() => {
    const loadAll = async () => {
      try {
        const [c, s, a, e] = await Promise.all([
          fetch('/courses.json').then(r => r.json()),
          fetch('/sessions.json').then(r => r.json()),
          fetch('/attendance.json').then(r => r.json()),
          fetch('/enrollments.json').then(r => r.json())
        ]);
        setCourses(c);
        setSessions(s);
        setAttendance(a);
        setEnrollments(e);
        if (c.length) setSelectedCourse(c[0].id);
      } catch (err) {
        console.error('Error loading JSON files:', err);
      }
    };
    loadAll();
  }, []);

  if (courses.length === 0 || sessions.length === 0) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
  }

  const courseSessions = useMemo(
    () => sessions.filter(s => s.courseId === selectedCourse),
    [sessions, selectedCourse]
  );

  const summary = useMemo(
    () => summarizeStudentCourseAttendance({ sessions: courseSessions, attendanceRecords: attendance, studentId }),
    [courseSessions, attendance, studentId]
  );

  const courseMeta = courses.find(c => c.id === selectedCourse) || {};
  const threshold = courseMeta.minAttendance || 75;

  const donutData = useMemo(() => {
    const sessionIds = new Set(courseSessions.map(s => s.id));
    const recs = attendance.filter(a => a.studentId === studentId && sessionIds.has(a.sessionId));
    let P = 0, L = 0, A = 0, E = 0;
    recs.forEach(r => {
      const st = (r.status || '').toLowerCase();
      if (st === 'present') P++;
      else if (st === 'late') L++;
      else if (st === 'excused') E++;
      else A++;
    });
    const recordedCount = P + L + E + A;
    const missing = Math.max(0, courseSessions.length - recordedCount);
    A += missing;
    const arr = [];
    if (P) arr.push({ name: 'Present', value: P });
    if (L) arr.push({ name: 'Late', value: L });
    if (E) arr.push({ name: 'Excused', value: E });
    if (A) arr.push({ name: 'Absent', value: A });
    return arr;
  }, [courseSessions, attendance, studentId]);

  return (
    <div>
      <Typography variant="h5" gutterBottom>My Attendance</Typography>

      <Box sx={{ mb: 2, display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
        <Select
          value={selectedCourse}
          onChange={(e) => setSelectedCourse(e.target.value)}
          aria-label="select course"
          sx={{ minWidth: 280 }}
        >
          {courses.map(c => <MenuItem key={c.id} value={c.id}>{c.id} - {c.title}</MenuItem>)}
        </Select>

        <Paper sx={{ p: 2, minWidth: 240 }}>
          <Typography variant="subtitle2">Overall Attendance</Typography>
          {summary.attendance === null
            ? <Typography variant="h6">NA</Typography>
            : <Typography variant="h4">{summary.attendance}%</Typography>}
          {summary.attendance !== null && summary.attendance < threshold && (
            <Chip label={`At Risk (<${threshold}%)`} color="error" sx={{ mt: 1 }} />
          )}
        </Paper>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <Paper sx={{ p: 2, width: 360 }}>
          <Typography variant="subtitle1" sx={{ mb: 1 }}>Attendance Distribution</Typography>
          {donutData.length === 0 ? <Typography>No records</Typography> : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={donutData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={90} label>
                  {donutData.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={COLORS[entry.name] || '#666'} />
                  ))}
                </Pie>
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Paper>

        <Paper sx={{ p: 2, minWidth: 320 }}>
          <Typography variant="subtitle1">Breakdown</Typography>
          <Table size="small" aria-label="breakdown table">
            <TableBody>
              <TableRow><TableCell><strong>Total sessions (T)</strong></TableCell><TableCell>{summary.T}</TableCell></TableRow>
              <TableRow><TableCell><strong>Counted sessions</strong></TableCell><TableCell>{summary.counted}</TableCell></TableRow>
              <TableRow><TableCell><strong>Present (P)</strong></TableCell><TableCell>{summary.P}</TableCell></TableRow>
              <TableRow><TableCell><strong>Absent (A)</strong></TableCell><TableCell>{summary.A}</TableCell></TableRow>
              <TableRow><TableCell><strong>Late (L)</strong></TableCell><TableCell>{summary.L}</TableCell></TableRow>
              <TableRow><TableCell><strong>Excused (E)</strong></TableCell><TableCell>{summary.E}</TableCell></TableRow>
              <TableRow><TableCell><strong>Effective Presents</strong></TableCell><TableCell>{summary.effective}</TableCell></TableRow>
            </TableBody>
          </Table>
        </Paper>
      </Box>

      <Paper sx={{ p: 2, mt: 2 }}>
        <Typography variant="subtitle1" sx={{ mb: 1 }}>Session-wise</Typography>
        {courseSessions.length === 0 ? (
          <Typography>No submitted sessions yet.</Typography>
        ) : (
          courseSessions.map(sess => {
            const rec = attendance.find(a => a.sessionId === sess.id && a.studentId === studentId);
            const status = rec ? rec.status : 'Absent';
            const color =
              status === 'Present' ? 'success'
                : status === 'Late' ? 'warning'
                : status === 'Excused' ? 'default'
                : 'error';
            return (
              <Box key={sess.id} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 1, borderBottom: '1px solid #eee' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{sess.date}</div>
                  <div style={{ fontSize: 12, color: '#666' }}>{sess.type || 'Lecture'}</div>
                </div>
                <Chip label={status} color={color} />
              </Box>
            );
          })
        )}
      </Paper>
    </div>
  );
}
