import mongoose from "mongoose";

const EventSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ["move", "click", "scroll", "key"],
    required: true,
  },
  x: { type: Number },
  y: { type: Number },
  button: { type: String },
  deltaX: { type: Number },
  deltaY: { type: Number },
  key: { type: String },
  t: { type: Number, required: true },
});

const RecordingSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    events: [EventSchema],
    resolution: {
      width: { type: Number, default: 1920 },
      height: { type: Number, default: 1080 },
    },
    duration: { type: Number, default: 0 },
    videoFileName: { type: String, default: "" },
    chunksReceived: { type: Number, default: 0 },
    isComplete: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Recording ||
  mongoose.model("Recording", RecordingSchema);
