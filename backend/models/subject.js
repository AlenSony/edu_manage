import mongoose from "mongoose";

const subjectSchema = new mongoose.Schema({
  name: { type: String, required: true },      // e.g., Math, Science
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher", required: true }, // Each subject is taught by one teacher
});

export default mongoose.model("Subject", subjectSchema);
