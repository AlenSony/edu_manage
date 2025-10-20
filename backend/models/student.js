import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema({
    name: { type: String, required: true },
    rollNo: { type: String, required: true },
    gender: String,
    dateOfBirth: Date,
    guardianName: String,
    guardianPhone: String,
    guardianEmail: String,
    guardianAddress: String,
    email: { type: String, unique: true },
    phone: String,
    address: String,
    class: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true }, // single class
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' },
    admissionDate: Date,
    subject:[{
        type:mongoose.Schema.Types.ObjectId,
    }],
    status: { type: String, default: 'Active' },
    notes: String,
});


const Student = mongoose.model('Student', studentSchema);

export default Student;
