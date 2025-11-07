import React, { useEffect, useState } from 'react';
import { DataGrid } from '@mui/x-data-grid';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import { loadJSON, saveJSON } from '../utils/attendance';
import Box from '@mui/material/Box';

export default function FacultySubmit() {
  const [sessions, setSessions] = useState([]);
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [openSession, setOpenSession] = useState(null);
  const [localMarks, setLocalMarks] = useState({});

  useEffect(() => {
    // seed if needed was handled elsewhere; load from localStorage seeded keys
    setSessions(loadJSON('sessions.json', []));
    setStudents(loadJSON('students.json', []));
    setAttendance(loadJSON('attendance.json', []));
  }, []);

  useEffect(() => {
    saveJSON('attendance.json', attendance);
  }, [attendance]);

  const rows = sessions.map((s) => {
    const isSubmitted = attendance.some(a => a.sessionId === s.id);
    return { id: s.id, date: s.date, slot: s.slot, course: s.courseId, type: s.type, status: isSubmitted ? 'Submitted' : 'Draft' };
  });

  const handleTake = (session) => {
    const recs = attendance.filter(a => a.sessionId === session.id);
    const marks = {};
    students.forEach(st => {
      const r = recs.find(x => x.studentId === st.id);
      marks[st.id] = r ? r.status : 'Absent';
    });
    setLocalMarks(marks);
    setOpenSession(session);
  };

  const setMark = (studentId, status) => {
    setLocalMarks(prev => ({ ...prev, [studentId]: status }));
  };

  const markAll = (status) => {
    const marks = {};
    students.forEach(s => marks[s.id] = status);
    setLocalMarks(marks);
  };

  const submitSession = () => {
    const others = attendance.filter(a => a.sessionId !== openSession.id);
    const newRecs = Object.entries(localMarks).map(([studentId, status]) => ({ sessionId: openSession.id, studentId, status }));
    const merged = [...others, ...newRecs];
    setAttendance(merged);
    saveJSON('attendance.json', merged);
    setOpenSession(null);
  };

  return (
    <div>
      <Typography variant="h5" gutterBottom>Faculty - Sessions</Typography>
      <div style={{ height: 480, width: '100%' }}>
        <DataGrid
          rows={rows}
          columns={[
            { field: 'date', headerName: 'Date', width: 120 },
            { field: 'slot', headerName: 'Slot', width: 140 },
            { field: 'course', headerName: 'Course', width: 120 },
            { field: 'type', headerName: 'Type', width: 120 },
            { field: 'status', headerName: 'Status', width: 120 },
            {
              field: 'actions', headerName: 'Actions', width: 200, renderCell: (params) => (
                <Button variant="contained" color="primary" onClick={() => handleTake(sessions.find(s => s.id === params.row.id))}>Take Attendance</Button>
              )
            }
          ]}
          pageSize={6}
        />
      </div>

      <Dialog fullScreen open={Boolean(openSession)} onClose={() => setOpenSession(null)} aria-labelledby="take-att-dialog">
        <DialogTitle id="take-att-dialog">Take Attendance - {openSession?.id}</DialogTitle>
        <DialogContent>
          <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
            <Button variant="outlined" onClick={() => markAll('Present')}>Mark all Present</Button>
            <Button variant="outlined" onClick={() => markAll('Absent')}>Mark all Absent</Button>
            <Button variant="outlined" onClick={() => markAll('Late')}>Mark all Late</Button>
            <Button variant="contained" color="secondary" onClick={submitSession}>Submit</Button>
          </Stack>

          <Alert severity="info" sx={{ mb: 2 }}>Draft mode. Submit will lock this session. Editing allowed after confirmation.</Alert>

          <Stack spacing={1}>
            {students.map(s => (
              <Box key={s.id} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 1, borderBottom: '1px solid #f3f3f3' }}>
                <div>
                  <strong>{s.name}</strong>
                  <div style={{ fontSize: 12, color: '#666' }}>{s.roll}</div>
                </div>

                <RadioGroup row value={localMarks[s.id] || 'Absent'} onChange={(e) => setMark(s.id, e.target.value)}>
                  <FormControlLabel value="Present" control={<Radio />} label="Present" />
                  <FormControlLabel value="Late" control={<Radio />} label="Late" />
                  <FormControlLabel value="Excused" control={<Radio />} label="Excused" />
                  <FormControlLabel value="Absent" control={<Radio />} label="Absent" />
                </RadioGroup>
              </Box>
            ))}
          </Stack>
        </DialogContent>
      </Dialog>
    </div>
  );
}