import bcrypt from "bcrypt";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";


import Attendance from "./models/attendance.js";
import Class from "./models/class.js";
import Student from "./models/student.js";
import Subject from "./models/subject.js";
import Teacher from "./models/teacher.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;
const MONGO_URL = process.env.MONGO_URL;

// ==========================
// 🧩 Middleware
// ==========================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));



// ✅ CORS setup
const allowedOrigins = ["http://localhost:5173", "http://localhost:5174"];
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) callback(null, true);
      else callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

// ✅ MongoDB connection
mongoose
  .connect(MONGO_URL, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// ============================================================
// 📍 AUTH: Signup
// ============================================================
app.post("/api/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ message: "All fields are required" });

    const existingUser = await Teacher.findOne({ email });
    if (existingUser)
      return res.status(400).json({ message: "Email already exists" });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new Teacher({ name, email, password: hashedPassword });
    await newUser.save();

    res.status(201).json({ message: "User created successfully" });
  } catch (err) {
    console.error("❌ Signup Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ============================================================
// 📍 AUTH: Login
// ============================================================
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ message: "All fields are required" });

    const user = await Teacher.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: "Incorrect password" });

    res.status(200).json({
      message: "Login successful",
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error("❌ Login Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ============================================================
// 📍 STUDENTS CRUD
// ============================================================
app.get("/api/students/:id", async (req, res) => {
  try {
    const students = await Student.find({ teacher: req.params.id })
      .populate({
        path: 'class',
        select: 'name subjects',
        populate: {
          path: 'subjects',
          select: 'name'
        }
      })
      .populate('teacher', 'name')
      .sort({ admissionDate: -1 });
    
    console.log("Fetched students with populated data:", JSON.stringify(students, null, 2));
    res.status(200).json(students);
  } catch (err) {
    console.error("❌ Error fetching students:", err);
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/api/students/:teacherId/:id", async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate("class", "name"); // populate class name and grade
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.status(200).json(student);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});


app.post("/api/students/:teacherId", async (req, res) => {
  try {
    const { className, classSubjects, ...studentData } = req.body;
    const teacherId = req.params.teacherId;
    
    // Handle class assignment
    let classId = null;
    if (className && className.trim()) {
      // Find existing class or create new one
      let existingClass = await Class.findOne({ name: className.trim() });
      if (!existingClass) {
        existingClass = await Class.create({ name: className.trim() });
      }
      classId = existingClass._id;
    }

    // Handle subject creation and linking to class
    if (classSubjects && Array.isArray(classSubjects) && classSubjects.length > 0) {
      const subjectIds = [];
      
      for (const subjectName of classSubjects) {
        if (subjectName.trim()) {
          // Check if subject already exists for this teacher
          let existingSubject = await Subject.findOne({ 
            name: subjectName.trim(), 
            teacher: teacherId 
          });
          
          if (!existingSubject) {
            // Create new subject with current teacher
            existingSubject = await Subject.create({ 
              name: subjectName.trim(), 
              teacher: teacherId 
            });
          }
          
          subjectIds.push(existingSubject._id);
        }
      }
      
      // Link subjects to the class
      if (classId && subjectIds.length > 0) {
        await Class.findByIdAndUpdate(
          classId,
          { 
            $addToSet: { 
              subjects: { $each: subjectIds } 
            } 
          },
          { new: true }
        );
      }
    }

    // Create student with proper class and teacher references
    const student = new Student({
      ...studentData,
      class: classId,
      teacher: teacherId
    });
    await student.save();

    // Update teacher's students array
    const teacher = await Teacher.findByIdAndUpdate(
      teacherId,
      { $push: { students: student._id } },
      { new: true }
    );
    if (!teacher)
      return res.status(404).json({ message: "Teacher not found" });

    res.status(201).json(student);
  } catch (err) {
    console.error("❌ Error creating student:", err);
    res.status(500).json({ message: "Server error" });
  }
});

app.patch("/api/students/:teacherId/:id", async (req, res) => {
  try {
    const { className, classSubjects, ...studentData } = req.body;
    const studentId = req.params.id;
    const teacherId = req.params.teacherId;
    
    // Handle class assignment
    let classId = null;
    if (className && className.trim()) {
      // Find existing class or create new one
      let existingClass = await Class.findOne({ name: className.trim() });
      if (!existingClass) {
        existingClass = await Class.create({ name: className.trim() });
      }
      classId = existingClass._id;
    }

    // Handle subject creation and linking to class
    if (classSubjects && Array.isArray(classSubjects) && classSubjects.length > 0) {
      const subjectIds = [];
      
      for (const subjectName of classSubjects) {
        if (subjectName.trim()) {
          // Check if subject already exists for this teacher
          let existingSubject = await Subject.findOne({ 
            name: subjectName.trim(), 
            teacher: teacherId 
          });
          
          if (!existingSubject) {
            // Create new subject with current teacher
            existingSubject = await Subject.create({ 
              name: subjectName.trim(), 
              teacher: teacherId 
            });
          }
          
          subjectIds.push(existingSubject._id);
        }
      }
      
      // Link subjects to the class
      if (classId && subjectIds.length > 0) {
        await Class.findByIdAndUpdate(
          classId,
          { 
            $addToSet: { 
              subjects: { $each: subjectIds } 
            } 
          },
          { new: true }
        );
      }
    }

    // Update student with proper class reference
    const student = await Student.findByIdAndUpdate(
      studentId, 
      {
        ...studentData,
        ...(classId && { class: classId })
      }, 
      {
        new: true,
        runValidators: true,
      }
    );
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.status(200).json(student);
  } catch (err) {
    console.error("❌ Error updating student:", err);
    res.status(500).json({ message: "Server error" });
  }
});

app.delete("/api/students/:teacherId/:id", async (req, res) => {
  try {
    const studentId = req.params.id;
    const teacherId = req.params.teacherId;
    
    // Find and delete the student
    const student = await Student.findByIdAndDelete(studentId);
    if (!student) return res.status(404).json({ message: "Student not found" });
    
    // Remove student from teacher's students array
    await Teacher.findByIdAndUpdate(
      teacherId,
      { $pull: { students: studentId } },
      { new: true }
    );
    
    res.status(200).json({ message: "Student deleted successfully" });
  } catch (err) {
    console.error("❌ Error deleting student:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ============================================================
// 📍 TEACHER PROFILE MANAGEMENT
// ============================================================



// ✅ GET teacher profile
app.get("/api/teacher/:id", async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.id);
    if (!teacher) return res.status(404).json({ message: "Teacher not found" });
    res.json(teacher);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});


// ✅ UPDATE teacher profile (personal info, subject, classes)
app.patch("/api/teacher/:id", async (req, res) => {
  try {
    const { 
      name, 
      phone, 
      address, 
      subject, 
      classes, 
      hireDate, 
      qualification, 
      designation, 
      salary, 
      gender, 
      dateOfBirth, 
      email, 
      status 
    } = req.body;
    
    const updatedTeacher = await Teacher.findByIdAndUpdate(
      req.params.id,
      {
        ...(name && { name }),
        ...(phone && { phone }),
        ...(address && { address }),
        ...(subject && { subject }),
        ...(classes && { classes }),
        ...(hireDate && { hireDate }),
        ...(qualification && { qualification }),
        ...(designation && { designation }),
        ...(salary && { salary }),
        ...(gender && { gender }),
        ...(dateOfBirth && { dateOfBirth }),
        ...(email && { email }),
        ...(status && { status }),
      },
      { new: true }
    );
    
    if (!updatedTeacher)
      return res.status(404).json({ message: "Teacher not found" });

    // Handle subject creation if subjects are provided
    if (subject && Array.isArray(subject) && subject.length > 0) {
      for (const subjectName of subject) {
        if (subjectName.trim()) {
          // Check if subject already exists for this teacher
          const existingSubject = await Subject.findOne({ 
            name: subjectName.trim(), 
            teacher: updatedTeacher._id 
          });
          
          if (!existingSubject) {
            await Subject.create({ 
              name: subjectName.trim(), 
              teacher: updatedTeacher._id 
            });
          }
        }
      }
    }

    // Handle class creation if classes are provided
    if (classes && Array.isArray(classes) && classes.length > 0) {
      for (const className of classes) {
        if (className.trim()) {
          // Check if class already exists
          const existingClass = await Class.findOne({ 
            name: className.trim()
          });
          
          if (!existingClass) {
            // Create new class
            const newClass = await Class.create({ 
              name: className.trim()
            });
            
            // Add subjects to the class if teacher has subjects
            if (updatedTeacher.subject && updatedTeacher.subject.length > 0) {
              // Find all subjects for this teacher
              const teacherSubjects = await Subject.find({ 
                teacher: updatedTeacher._id 
              });
              
              if (teacherSubjects.length > 0) {
                // Add subjects to the class
                await Class.findByIdAndUpdate(
                  newClass._id,
                  { $push: { subjects: { $each: teacherSubjects.map(sub => sub._id) } } },
                  { new: true }
                );
              }
            }
          } else {
            // If class exists, add teacher's subjects to it if not already present
            if (updatedTeacher.subject && updatedTeacher.subject.length > 0) {
              const teacherSubjects = await Subject.find({ 
                teacher: updatedTeacher._id 
              });
              
              if (teacherSubjects.length > 0) {
                // Add subjects to existing class (avoiding duplicates)
                await Class.findByIdAndUpdate(
                  existingClass._id,
                  { 
                    $addToSet: { 
                      subjects: { $each: teacherSubjects.map(sub => sub._id) } 
                    } 
                  },
                  { new: true }
                );
              }
            }
          }
        }
      }
    }

    res
      .status(200)
      .json({ message: "Profile updated successfully", teacher: updatedTeacher });
  } catch (err) {
    console.error("❌ Error updating teacher:", err);
    res.status(500).json({ message: "Server error" });
  }
});



// ============================================================
// 📍 DEBUG ENDPOINTS
// ============================================================
app.get("/api/debug/classes", async (req, res) => {
  try {
    const classes = await Class.find().populate('subjects', 'name');
    console.log("All classes with subjects:", JSON.stringify(classes, null, 2));
    res.json(classes);
  } catch (err) {
    console.error("❌ Error fetching classes:", err);
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/api/debug/subjects", async (req, res) => {
  try {
    const subjects = await Subject.find().populate('teacher', 'name');
    console.log("All subjects with teachers:", JSON.stringify(subjects, null, 2));
    res.json(subjects);
  } catch (err) {
    console.error("❌ Error fetching subjects:", err);
    res.status(500).json({ message: "Server error" });
  }
});


// Attendance Endpoints
app.get("/api/subjects/:id", async(req,res)=> {
  const subjectList = await Subject.find({teacher: req.params.id});
  if(!subjectList)
    res.status(404).json({ message: "No subjects found"});
  res.json(subjectList);
});

app.get("/api/class/:id", async(req,res)=> {
  const classList = await Class.find({teacher: req.params.id});
  if(!classList)
    res.status(404).json({ message: "No classes found"});
  res.json(classList);
});

app.post("/api/attendance", async (req, res) => {
  try {
    const records = req.body; // Array of attendance objects

    if (!Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ message: "No attendance data provided" });
    }

    // Save records one by one (or use insertMany)
    const savedRecords = [];
    for (const record of records) {
      const { studentId, date, status, subject, class: classId } = record;

      if (!studentId || !date || !status || !subject) {
        continue; // skip invalid records
      }

      // Use upsert to avoid duplicate attendance for same student & date
      const saved = await Attendance.findOneAndUpdate(
        { studentId, date, subject },
        { studentId, date, status, subject, class: classId || null },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      savedRecords.push(saved);
    }

    res.status(201).json({ message: "Attendance saved successfully", data: savedRecords });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});
app.get("/api/attendance/student/:studentId", async (req, res) => {
  try {
    const studentId = req.params.studentId;

    const records = await Attendance.find({ studentId })
      .populate("subject", "name") // populate subject name
      .populate("class", "name")   // populate class name
      .sort({ date: -1 });          // latest first

    if (!records || records.length === 0) {
      return res.status(404).json({ message: "No attendance records found" });
    }

    res.status(200).json(records);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});
// ============================================================
// 🚀 Start Server
// ============================================================
app.listen(port, () => {
  console.log(`✅ Server running on port ${port}`);
});
