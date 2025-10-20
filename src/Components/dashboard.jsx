import { useEffect, useState } from 'react';
import '../stylings/dashboard.css';

const Dashboard = () => {
  const [students, setStudents] = useState([]);
  const [activeView, setActiveView] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    _id: null,
    name: '',
    rollNo: '',
    gender: '',
    dateOfBirth: '',
    guardianName: '',
    guardianPhone: '',
    guardianEmail: '',
    guardianAddress: '',
    email: '',
    phone: '',
    address: '',
    className: '',
    classTeacherName: '',
    classSubjects: [],
    admissionDate: '',
    status: 'Active',
    notes: '',
  });

  // Fetch students from backend
  const fetchStudents = async () => {
    try {
      const teacher = JSON.parse(localStorage.getItem("user"));
      const teacherId = teacher.id;
      const res = await fetch(`http://localhost:3000/api/students/${teacherId}`);
      const data = await res.json();
      setStudents(data);
    } catch (err) {
      console.error('❌ Error fetching students:', err);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleInputChange = e => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
  
    try {
      const teacher = JSON.parse(localStorage.getItem("user"));
      const teacherId = teacher.id;
      
      // Prepare form data with proper classSubjects handling
      const submitData = {
        ...formData,
        classSubjects: typeof formData.classSubjects === 'string' 
          ? formData.classSubjects.split(',').map(s => s.trim()).filter(s => s)
          : formData.classSubjects
      };
      
      if (isEditing) {
        // Update existing student via PATCH request
        const res = await fetch(`http://localhost:3000/api/students/${teacherId}/${formData._id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(submitData),
        });
        if (!res.ok) throw new Error('Failed to update student');
      } else {
        // Create new student via POST request
        const res = await fetch(`http://localhost:3000/api/students/${teacherId}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(submitData),
        });
        if (!res.ok) throw new Error('Failed to create student');
      }
  
      // Refresh students list from backend
      fetchStudents();
  
      // Reset form and go back to dashboard
      setFormData({
        name: '',
        rollNo: '',
        gender: '',
        dateOfBirth: '',
        guardianName: '',
        guardianPhone: '',
        guardianEmail: '',
        guardianAddress: '',
        email: '',
        phone: '',
        address: '',
        className: '',
        classTeacherName: '',
        classSubjects: [],
        admissionDate: '',
        status: 'Active',
        notes: '',
      });
      setIsEditing(false);
      setActiveView('dashboard');
  
    } catch (err) {
      console.error('❌ Error submitting student:', err);
      alert('Failed to save student. Check console for details.');
    }
  };
  const handleEdit = (student) => {
    // Helper function to convert ISO date to yyyy-MM-dd format
    const formatDateForInput = (dateString) => {
      if (!dateString) return '';
      const date = new Date(dateString);
      return date.toISOString().split('T')[0];
    };
    
    // Extract class information from populated data
    const className = student.class?.name || '';
    const classTeacherName = student.teacher?.name || '';
    const classSubjects = student.class?.subjects 
      ? (Array.isArray(student.class.subjects) 
          ? student.class.subjects.map(sub => sub.name || sub).join(', ')
          : student.class.subjects)
      : '';
    
    
    // Convert classSubjects array to string for display in form
    const studentData = {
      ...student,
      className: className,
      classTeacherName: classTeacherName,
      classSubjects: classSubjects,
      // Convert date fields to proper format for HTML date inputs
      dateOfBirth: formatDateForInput(student.dateOfBirth),
      admissionDate: formatDateForInput(student.admissionDate)
    };
    setFormData(studentData);
    setIsEditing(true);
    setActiveView('form');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this student?')) return;
  
    try {
      const teacher = JSON.parse(localStorage.getItem("user"));
      const teacherId = teacher.id;
      const res = await fetch(`http://localhost:3000/api/students/${teacherId}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete student');
  
      // Remove student from local state
      setStudents(students.filter(student => student._id !== id));
    } catch (err) {
      console.error('❌ Error deleting student:', err);
      alert('Failed to delete student. Check console for details.');
    }
  };
  

  const handleCancel = () => {
    setFormData({
      _id: null,
      name: '',
      dateOfBirth: '',
      guardianName: '',
      guardianPhone: '',
      guardianEmail: '',
      guardianAddress: '',
      gender: '',
      email: '',
      phone: '',
      address: '',
      className: '',
      classTeacherName: '',
      classSubjects: [],
      admissionDate: '',
      status: 'Active',
      notes: '',
    });
    setIsEditing(false);
    setActiveView('dashboard');
  };

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (student.class?.name && student.class.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
    student.rollNo.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderStudentCards = () => {
    if (filteredStudents.length === 0) return <div className="no-students">No students found</div>;

    return filteredStudents.map(student => (
      <div className="student-card" key={student._id}>
        <div className="student-card-header">
          <h3>{student.name}</h3>
          <span className="class">{student.class?.name || 'No Class'}</span>
        </div>
        <div className="student-card-body">
          <p><strong>Roll No:</strong> {student.rollNo}</p>
          <p><strong>Gender:</strong> {student.gender}</p>
          <p><strong>Email:</strong> {student.email}</p>
          <p><strong>Phone:</strong> {student.phone}</p>
          <p><strong>Class Teacher:</strong> {student.teacher?.name || 'N/A'}</p>
          <p><strong>Status:</strong> {student.status}</p>
        </div>
        <div className="student-card-actions">
          <button className="edit-btn" onClick={() => handleEdit(student)}>Edit</button>
          <button className="delete-btn" onClick={() => handleDelete(student._id)}>Delete</button>
        </div>
      </div>
    ));
  };

  const renderStudentForm = () => (
    <div className="student-form-container">
      <h2>{isEditing ? 'Edit Student' : 'Add New Student'}</h2>
      <form className="student-form" onSubmit={handleSubmit}>
  
        {/* Name and Roll Number */}
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="rollNo">Roll Number</label>
            <input
              type="text"
              id="rollNo"
              name="rollNo"
              value={formData.rollNo}
              onChange={handleInputChange}
              required
            />
          </div>
        </div>
  
        {/* Gender and Date of Birth */}
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="gender">Gender</label>
            <input
              type="text"
              id="gender"
              name="gender"
              value={formData.gender}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="dateOfBirth">Date of Birth</label>
            <input
              type="date"
              id="dateOfBirth"
              name="dateOfBirth"
              value={formData.dateOfBirth}
              onChange={handleInputChange}
            />
          </div>
        </div>
  
        {/* Guardian Details */}
        <h3>Parent/Guardian Details</h3>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="guardianName">Guardian Name</label>
            <input
              type="text"
              id="guardianName"
              name="guardianName"
              value={formData.guardianName}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="guardianPhone">Guardian Phone</label>
            <input
              type="tel"
              id="guardianPhone"
              name="guardianPhone"
              value={formData.guardianPhone}
              onChange={handleInputChange}
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="guardianEmail">Guardian Email</label>
            <input
              type="email"
              id="guardianEmail"
              name="guardianEmail"
              value={formData.guardianEmail}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="guardianAddress">Guardian Address</label>
            <input
              type="text"
              id="guardianAddress"
              name="guardianAddress"
              value={formData.guardianAddress}
              onChange={handleInputChange}
            />
          </div>
        </div>
  
        {/* Student Contact Details */}
        <h3>Student Contact Details</h3>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="email">Student Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="phone">Student Phone</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
            />
          </div>
        </div>
  
        <div className="form-group">
          <label htmlFor="address">Student Address</label>
          <input
            type="text"
            id="address"
            name="address"
            value={formData.address}
            onChange={handleInputChange}
          />
        </div>
  
        {/* Class Details */}
        <h3>Class Details</h3>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="className">Class Name</label>
            <input
              type="text"
              id="className"
              name="className"
              value={formData.className}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="classTeacherName">Class Teacher Name</label>
            <input
              type="text"
              id="classTeacherName"
              name="classTeacherName"
              value={formData.classTeacherName}
              onChange={handleInputChange}
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="classSubjects">Class Subjects (comma separated)</label>
            <input
              type="text"
              id="classSubjects"
              name="classSubjects"
              value={formData.classSubjects}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="admissionDate">Admission Date</label>
            <input
              type="date"
              id="admissionDate"
              name="admissionDate"
              value={formData.admissionDate}
              onChange={handleInputChange}
            />
          </div>
        </div>
  
        {/* Status */}
        <div className="form-group">
          <label htmlFor="status">Status</label>
          <select
            id="status"
            name="status"
            value={formData.status}
            onChange={handleInputChange}
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
  
        {/* Notes */}
        <div className="form-group">
          <label htmlFor="notes">Notes</label>
          <textarea
            id="notes"
            name="notes"
            value={formData.notes}
            onChange={handleInputChange}
          />
        </div>
  
        {/* Actions */}
        <div className="form-actions">
          <button type="submit" style={{ backgroundColor: 'green', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '5px', cursor: 'pointer' }}>
            {isEditing ? 'Update Student' : 'Add Student'}
          </button>
          <button type="button" onClick={handleCancel} style={{ backgroundColor: 'red', color: 'white', marginLeft: '10px', border: 'none', padding: '10px 20px', borderRadius: '5px', cursor: 'pointer' }}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );

  return (
    <div className="dashboard">
      <nav className="navbar">
        <div className="navbar-brand"><h1>Student Dashboard</h1></div>
        <div className="navbar-menu">
          <button className={activeView === 'dashboard' ? 'active' : ''} onClick={() => setActiveView('dashboard')}>Dashboard</button>
          <button className={activeView === 'addStudent' ? 'active' : ''} onClick={() => { setIsEditing(false); setActiveView('addStudent'); }}>Add Student</button>
          <a href="/attendance" className="nav-link">Attendance</a>
          <a href="/profile" className="profile-link">Profile</a>
        </div>
      </nav>

      <div className="dashboard-content">
        {activeView === 'dashboard' && (
          <>
            <div className="search-bar">
              <input type="text" placeholder="Search..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
            </div>
            <div className="student-cards">{renderStudentCards()}</div>
          </>
        )}
        {(activeView === 'addStudent' || activeView === 'form') && renderStudentForm()}
      </div>
    </div>
  );
};

export default Dashboard;
