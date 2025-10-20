import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../stylings/attendance.css';

const Attendance = () => {
  const navigate = useNavigate();

  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [students, setStudents] = useState([]);
  const [attendanceData, setAttendanceData] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [selectedClass, setSelectedClass] = useState('');
  const [classes, setClasses] = useState([]);
  const [studentHistory, setStudentHistory] = useState([]);

  // Fetch subjects for logged-in teacher
  const fetchSubjects = async () => {
    try {
      const teacher = JSON.parse(localStorage.getItem("user"));
      const res = await fetch(`http://localhost:3000/api/subjects/${teacher.id}`);
      if (!res.ok) throw new Error("Failed to fetch subjects");
      const data = await res.json();
      setSubjects(data);
    } catch (err) {
      console.error("❌ Error fetching subjects:", err);
    }
  };

  // Fetch students
  const fetchStudents = async () => {
    try {
      const teacher = JSON.parse(localStorage.getItem("user"));
      const res = await fetch(`http://localhost:3000/api/students/${teacher.id}`);
      if (!res.ok) throw new Error("Failed to fetch students");
      const data = await res.json();
      setStudents(data);

      // Extract unique classes
      const uniqueClasses = [...new Set(data.map(s => s.className))];
      setClasses(uniqueClasses);

      // Initialize attendance as Present
      const initialAttendance = {};
      data.forEach(student => {
        initialAttendance[student._id] = 'Present';
      });
      setAttendanceData(initialAttendance);
    } catch (err) {
      console.error("❌ Error fetching students:", err);
    }
  };

  useEffect(() => {
    fetchSubjects();
    fetchStudents();
  }, []);

  const handleAttendanceChange = (studentId, status) => {
    setAttendanceData(prev => ({ ...prev, [studentId]: status }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSubject) {
      setMessage({ text: 'Please select a subject', type: 'error' });
      return;
    }

    setIsLoading(true);

    const attendanceRecords = students
      .filter(s => !selectedClass || s.className === selectedClass) // apply class filter
      .map(student => ({
        studentId: student._id,
        date,
        status: attendanceData[student._id],
        subject: selectedSubject,
        class: student.classId
      }));

    try {
      const res = await fetch('http://localhost:3000/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(attendanceRecords),
      });

      if (!res.ok) throw new Error('Failed to save attendance');

      setMessage({ text: 'Attendance saved successfully!', type: 'success' });
    } catch (err) {
      console.error(err);
      setMessage({ text: 'Error saving attendance', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const markAll = (status) => {
    const newData = {};
    students
      .filter(s => !selectedClass || s.className === selectedClass)
      .forEach(student => {
        newData[student._id] = status;
      });
    setAttendanceData(newData);
  };

  // Fetch a single student's attendance history
  const fetchStudentHistory = async (studentId) => {
    try {
      const res = await fetch(`http://localhost:3000/api/attendance/student/${studentId}`);
      if (!res.ok) throw new Error("Failed to fetch history");
      const data = await res.json();
      setStudentHistory(data);
    } catch (err) {
      console.error(err);
      setMessage({ text: 'Error fetching student history', type: 'error' });
    }
  };

  return (
    <div className="dashboard">
      <nav className="navbar">
        <div className="brand">Student Management System</div>
        <div className="nav-menu">
          <button className="nav-button" onClick={() => navigate('/dashboard')}>Dashboard</button>
          <button className="nav-button" onClick={() => navigate('/attendance')}>Attendance</button>
          <button className="nav-button" onClick={() => navigate('/profile')}>Profile</button>
        </div>
        <div className="profile-link" onClick={() => navigate('/profile')}>
          <span className="profile-icon">👤</span>
          Admin
        </div>
      </nav>

      <div className="dashboard-content">
        <div className="attendance-container">
          <h1 className="attendance-title">Student Attendance</h1>
          <p className="attendance-subtitle">Mark attendance by subject, date, and class</p>

          {message.text && <div className={`message ${message.type}`}>{message.text}</div>}

          <form onSubmit={handleSubmit} className="attendance-form">
            <div className="form-controls">
              <div className="form-group">
                <label>Date:</label>
                <input type="date" value={date} onChange={e => setDate(e.target.value)} />
              </div>

              <div className="form-group">
                <label>Subject:</label>
                <select value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)}>
                  <option value="">Select Subject</option>
                  {subjects.map((sub, idx) => (
                    <option key={sub?._id || sub?.name || idx} value={sub?._id || sub?.name || ''}>
                      {sub?.name || String(sub)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Class:</label>
                <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
                  <option value="">All Classes</option>
                  {classes.map((cls, idx) => (
                    <option key={cls || idx} value={cls || ''}>{cls || 'Unknown'}</option>
                  ))}
                </select>
              </div>

              <div className="bulk-actions">
                <button type="button" className="bulk-btn present-btn" onClick={() => markAll('Present')}>Mark All Present</button>
                <button type="button" className="bulk-btn absent-btn" onClick={() => markAll('Absent')}>Mark All Absent</button>
              </div>

              <button type="submit" className="save-btn" disabled={isLoading}>
                {isLoading ? 'Saving...' : 'Save Attendance'}
              </button>
            </div>

            <div className="attendance-table-container">
              <table className="attendance-table">
                <thead>
                  <tr>
                    <th>Roll No</th>
                    <th>Name</th>
                    <th>Grade</th>
                    <th>Status</th>
                    <th>History</th>
                  </tr>
                </thead>
                <tbody>
                  {students
                    .filter(s => !selectedClass || s.className === selectedClass)
                    .map(student => (
                      <tr key={student._id}>
                        <td>{student.rollNo}</td>
                        <td>{student.name}</td>
                        <td>{student.grade}</td>
                        <td>
                          <div className="attendance-options">
                            {['Present', 'Absent', 'Late', 'Excused'].map(status => (
                              <label key={status} className="attendance-option">
                                <input
                                  type="radio"
                                  name={`attendance-${student._id}`}
                                  checked={attendanceData[student._id] === status}
                                  onChange={() => handleAttendanceChange(student._id, status)}
                                />
                                <span className={`status-indicator ${status.toLowerCase()}`}>{status}</span>
                              </label>
                            ))}
                          </div>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="history-btn"
                            onClick={() => fetchStudentHistory(student._id)}
                          >
                            View History
                          </button>
                        </td>
                      </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </form>

          {studentHistory.length > 0 && (
            <div className="history-container">
              <h3>Student Attendance History</h3>
              <table className="attendance-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Subject</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {studentHistory.map(record => (
                    <tr key={record._id}>
                      <td>{new Date(record.date).toLocaleDateString()}</td>
                      <td>{record.subject.name}</td>
                      <td>{record.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default Attendance;
