import React, { useEffect, useState, useMemo } from 'react';
import { DataGrid } from '@mui/x-data-grid';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import { summarizeStudentCourseAttendance, loadJSON } from '../utils/attendance';
import Box from '@mui/material/Box';

export default function CoordinatorView() {
  const [courses, setCourses] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [students, setStudents] = useState([]);
  const [enrollments, setEnrollments] = useState([]);

  useEffect(() => {
    setCourses(loadJSON('courses.json', []));
    setSessions(loadJSON('sessions.json', []));
    setAttendance(loadJSON('attendance.json', []));
    setStudents(loadJSON('students.json', []));
    setEnrollments(loadJSON('enrollments.json', []));
  }, []);

  const buildRows = useMemo(() => {
    return courses.map(c => {
      const courseSessions = sessions.filter(s => s.courseId === c.id);
      const T = courseSessions.length;
      // determine enrolled students for this course using enrollments.json
      const enrolledIds = enrollments
        .filter(en => en.courseId === c.id)
        .map(en => en.studentId);
      const enrolledStudents = students.filter(s => enrolledIds.includes(s.id));
      const perStudent = enrolledStudents.map(st => {
        const sum = summarizeStudentCourseAttendance({ sessions: courseSessions, attendanceRecords: attendance, studentId: st.id });
        return sum.attendance;
      }).filter(x => x !== null);
      const avg = perStudent.length === 0 ? 'NA' : ((perStudent.reduce((a, b) => a + b, 0) / perStudent.length).toFixed(2));
      const below = perStudent.filter(x => x !== null && x < (c.minAttendance || 75)).length;
      return { id: c.id, code: c.id, title: c.title, faculty: c.faculty, total: T, avg, below, enrolledCount: enrolledStudents.length || 0 };
    });
  }, [courses, sessions, attendance, students, enrollments]);

  const exportShortageCSV = () => {
    // gather all students below threshold across courses and export
    const rows = [];
    for (const c of courses) {
      const courseSessions = sessions.filter(s => s.courseId === c.id);
      const enrolledIds = enrollments.filter(en => en.courseId === c.id).map(en => en.studentId);
      const enrolledStudents = students.filter(s => enrolledIds.includes(s.id));
      for (const st of enrolledStudents) {
        const sum = summarizeStudentCourseAttendance({ sessions: courseSessions, attendanceRecords: attendance, studentId: st.id });
        const pct = sum.attendance;
        if (pct !== null && pct < (c.minAttendance || 75)) {
          rows.push({
            courseId: c.id,
            courseTitle: c.title,
            studentId: st.id,
            studentName: st.name,
            attendancePct: pct
          });
        }
      }
    }

    if (rows.length === 0) {
      alert('No students below threshold to export');
      return;
    }

    const header = ['courseId', 'courseTitle', 'studentId', 'studentName', 'attendancePct'];
    const csv = [header.join(',')].concat(rows.map(r => [
      r.courseId, `"${r.courseTitle.replace(/"/g, '""')}"`, r.studentId, `"${r.studentName.replace(/"/g, '""')}"`, r.attendancePct
    ].join(','))).join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shortage_list_${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <Typography variant="h5" gutterBottom>Coordinator - Courses</Typography>

      <Paper sx={{ p: 2, mb: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="body2">Filters (demo)</Typography>
          <Button variant="contained" color="primary" onClick={exportShortageCSV}>Export Shortage CSV</Button>
        </Box>
      </Paper>

      <div style={{ height: 520, width: '100%' }}>
        <DataGrid
          rows={buildRows}
          columns={[
            { field: 'code', headerName: 'Code', width: 120 },
            { field: 'title', headerName: 'Title', width: 240 },
            { field: 'faculty', headerName: 'Faculty', width: 160 },
            { field: 'enrolledCount', headerName: 'Enrolled', width: 110 },
            { field: 'total', headerName: 'Total Sessions', width: 140 },
            { field: 'avg', headerName: 'Avg % Attendance', width: 160 },
            { field: 'below', headerName: '<75% Count', width: 130 },
            {
              field: 'actions', headerName: 'Actions', width: 180, renderCell: (params) => (
                <Button variant="contained" color="primary" onClick={() => alert('Open course details - demo')}>View</Button>
              )
            }
          ]}
          pageSize={8}
        />
      </div>
    </div>
  );
}