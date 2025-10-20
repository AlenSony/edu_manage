import mongoose from 'mongoose';

const teacherSchema = new mongoose.Schema({
    name: { type: String, required: true },
    gender: String,
    dateOfBirth: Date,
    email: { type: String, unique: true },
    password: String,
    subject: [String],
    phone: String,
    address: String,
    hireDate: Date,
    qualification: String,
    designation: String,
    salary: Number,
    classes: [{ type: String }], // simplified for your comma-separated input
    students: [{ type: mongoose.Schema.Types.ObjectId, ref: "Student" }],
    status: { type: String, default: "Active" },
  });
  

const Teacher = mongoose.model('Teacher', teacherSchema);
export default Teacher;
