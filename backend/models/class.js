import mongoose from "mongoose";

const classSchema = new mongoose.Schema({
  name: { type: String, required: true }, // e.g., "10A", "12B"
  students: [{ type: mongoose.Schema.Types.ObjectId, ref: "Student" }],
  subjects: [{ type: mongoose.Schema.Types.ObjectId, ref: "Subject" }], // subjects being taught in this class
});

export default mongoose.model("Class", classSchema);
