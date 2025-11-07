export function loadJSON(key, fallback = []) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    localStorage.removeItem(key);
    return fallback;
  }
}

export function saveJSON(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error('saveJSON error', e);
  }
}

export function summarizeStudentCourseAttendance({ sessions = [], attendanceRecords = [], studentId }) {
  const submittedSessions = sessions || [];
  const T = submittedSessions.length;
  let P = 0, A = 0, L = 0, E = 0;

  const sessionIds = new Set(submittedSessions.map(s => s.id));
  const recs = attendanceRecords.filter(r => r.studentId === studentId && sessionIds.has(r.sessionId));

  recs.forEach(r => {
    const status = (r.status || '').toLowerCase();
    if (status === 'present') P++;
    else if (status === 'late') L++;
    else if (status === 'excused') E++;
    else A++;
  });

  const counted = T - E;
  const effective = P + 0.5 * L;
  const attendance = counted === 0 ? null : Number(((effective / counted) * 100).toFixed(2));

  return { T, P, A, L, E, counted, effective, attendance };
}