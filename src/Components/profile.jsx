import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../stylings/profile.css";

const Profile = () => {
  const navigate = useNavigate();
  const [teacherData, setTeacherData] = useState(null);
  const [formData, setFormData] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fetch teacher details from backend
  const fetchTeacherData = async () => {
    try {
      const teacher = JSON.parse(localStorage.getItem("user"));
      const res = await fetch(`http://localhost:3000/api/teacher/${teacher.id}`);
      if (!res.ok) throw new Error("Failed to fetch teacher data");
      const data = await res.json();
      setTeacherData(data);
      setFormData(data);
    } catch (err) {
      console.error("❌ Error fetching teacher:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeacherData();
  }, []);

  // Update teacher info
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const teacher = JSON.parse(localStorage.getItem("user"));
      const res = await fetch(`http://localhost:3000/api/teacher/${teacher.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error("Failed to update teacher data");
      const updated = await res.json();
      setTeacherData(updated.teacher);
      console.log(updated.teacher);
      setIsEditing(false);
    } catch (err) {
      console.error("❌ Error updating teacher:", err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  if (loading) return <p>Loading...</p>;
  if (!teacherData) return <p>No teacher data found.</p>;

  return (
    <div className="profile-container">
      <header className="profile-header">
        <h1>Teacher Profile</h1>
        <button className="back-to-dashboard" onClick={() => navigate("/dashboard")}>
          Back to Dashboard
        </button>
      </header>

      <div className="profile-content">
        <div className="profile-card">
          {!isEditing ? (
            <>
              <div className="profile-info">
                <div className="profile-sidebar">
                  <h2 className="profile-name">{teacherData.name}</h2>
                  <p className="profile-title">{teacherData.designation}</p>
                  <span className="profile-status">{teacherData.status}</span>
                </div>

                <div className="profile-details">
                  <div className="profile-section">
                    <h3 className="profile-section-title">Personal Information</h3>
                    <div className="profile-data">
                      <div className="profile-data-item">
                        <div className="profile-data-label">Email</div>
                        <div className="profile-data-value">{teacherData.email}</div>
                      </div>
                      <div className="profile-data-item">
                        <div className="profile-data-label">Phone</div>
                        <div className="profile-data-value">{teacherData.phone}</div>
                      </div>
                      <div className="profile-data-item">
                        <div className="profile-data-label">Gender</div>
                        <div className="profile-data-value">{teacherData.gender}</div>
                      </div>
                      <div className="profile-data-item">
                        <div className="profile-data-label">Date of Birth</div>
                        <div className="profile-data-value">{teacherData.dateOfBirth}</div>
                      </div>
                      <div className="profile-data-item">
                        <div className="profile-data-label">Address</div>
                        <div className="profile-data-value">{teacherData.address}</div>
                      </div>
                    </div>
                  </div>

                  <div className="profile-section">
                    <h3 className="profile-section-title">Professional Information</h3>
                    <div className="profile-data">
                      <div className="profile-data-item">
                        <div className="profile-data-label">Qualification</div>
                        <div className="profile-data-value">{teacherData.qualification}</div>
                      </div>
                      <div className="profile-data-item">
                        <div className="profile-data-label">Designation</div>
                        <div className="profile-data-value">{teacherData.designation}</div>
                      </div>
                      <div className="profile-data-item">
                        <div className="profile-data-label">Subject</div>
                        <div className="profile-data-value">{teacherData.subject}</div>
                      </div>
                      <div className="profile-data-item">
                        <div className="profile-data-label">Classes</div>
                        <div className="profile-data-value">{(teacherData.classes || []).join(", ")}</div>
                      </div>
                      <div className="profile-data-item">
                        <div className="profile-data-label">Hire Date</div>
                        <div className="profile-data-value">{teacherData.hireDate}</div>
                      </div>
                      <div className="profile-data-item">
                        <div className="profile-data-label">Salary</div>
                        <div className="profile-data-value">${teacherData.salary}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="profile-actions">
                <button className="edit-profile-btn" onClick={() => setIsEditing(true)}>
                  Edit Profile
                </button>
              </div>
            </>
          ) : (
            <form className="edit-profile-form" onSubmit={handleSubmit}>
              <div className="profile-info">
                <div className="profile-sidebar">
                  <h2 className="profile-name">{formData.name}</h2>
                  <p className="profile-title">{formData.designation}</p>
                </div>

                <div className="profile-details">
                  <div className="profile-section">
                    <h3 className="profile-section-title">Personal Information</h3>
                    <div className="form-grid">
                      <div className="form-group">
                        <label>Name</label>
                        <input name="name" value={formData.name || ""} onChange={handleChange} required />
                      </div>
                      <div className="form-group">
                        <label>Email</label>
                        <input name="email" value={formData.email || ""} disabled />
                      </div>
                      <div className="form-group">
                        <label>Phone</label>
                        <input name="phone" value={formData.phone || ""} onChange={handleChange} />
                      </div>
                      <div className="form-group">
                        <label>Gender</label>
                        <select name="gender" value={formData.gender || ""} onChange={handleChange}>
                          <option value="">Select Gender</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Date of Birth</label>
                        <input type="date" name="dateOfBirth" value={formData.dateOfBirth || ""} onChange={handleChange} />
                      </div>
                      <div className="form-group" style={{ gridColumn: "span 2" }}>
                        <label>Address</label>
                        <input name="address" value={formData.address || ""} onChange={handleChange} />
                      </div>
                    </div>
                  </div>

                  <div className="profile-section">
                    <h3 className="profile-section-title">Professional Information</h3>
                    <div className="form-grid">
                      <div className="form-group">
                        <label>Qualification</label>
                        <input name="qualification" value={formData.qualification || ""} onChange={handleChange} />
                      </div>
                      <div className="form-group">
                        <label>Designation</label>
                        <input name="designation" value={formData.designation || ""} onChange={handleChange} />
                      </div>
                      <div className="form-group">
                        <label>Subject</label>
                        <input name="subject" value={formData.subject || ""} onChange={handleChange} />
                      </div>
                      <div className="form-group" style={{ gridColumn: "span 2" }}>
                        <label>Classes (comma separated)</label>
                        <input
                          name="classes"
                          value={Array.isArray(formData.classes) ? formData.classes.join(", ") : ""}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              classes: e.target.value.split(",").map((cls) => cls.trim()),
                            }))
                          }
                        />
                      </div>
                      <div className="form-group">
                        <label>Hire Date</label>
                        <input type="date" name="hireDate" value={formData.hireDate || ""} onChange={handleChange} />
                      </div>
                      <div className="form-group">
                        <label>Salary</label>
                        <input type="number" name="salary" value={formData.salary || ""} onChange={handleChange} />
                      </div>
                      <div className="form-group">
                        <label>Status</label>
                        <select name="status" value={formData.status || ""} onChange={handleChange}>
                          <option value="Active">Active</option>
                          <option value="On Leave">On Leave</option>
                          <option value="Inactive">Inactive</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="save-btn">Save Changes</button>
                <button type="button" className="cancel-btn" onClick={() => setIsEditing(false)}>Cancel</button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
