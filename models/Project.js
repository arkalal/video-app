import mongoose from "mongoose";

const SceneSchema = new mongoose.Schema({
  id: { type: String, required: true },
  from: { type: Number, required: true },
  to: { type: Number, required: true },
  action: {
    type: String,
    enum: ["intro", "focus", "highlight", "transition", "outro"],
    default: "focus",
  },
  camera: {
    type: String,
    enum: [
      "static",
      "slow-zoom-in",
      "zoom-to-cursor",
      "pan-left",
      "pan-right",
      "pull-back",
    ],
    default: "static",
  },
  focus: {
    type: String,
    enum: ["cursor-click", "region", "full-screen"],
    default: "full-screen",
  },
  highlight: { type: String, default: "" },
  caption: { type: String, default: "" },
  captionPosition: {
    type: String,
    enum: ["bottom-center", "top-left", "top-center"],
    default: "bottom-center",
  },
  transition: {
    type: String,
    enum: ["fade", "slide-left", "slide-up", "cut"],
    default: "fade",
  },
});

const GlobalStyleSchema = new mongoose.Schema({
  preset: {
    type: String,
    enum: ["clean-saas", "premium-blur", "minimal-launch"],
    default: "clean-saas",
  },
  blurBackground: { type: Boolean, default: true },
  cornerRadius: { type: Number, default: 24 },
  shadow: {
    type: String,
    enum: ["none", "soft", "strong"],
    default: "soft",
  },
  font: { type: String, default: "Geist" },
  cursorStyle: {
    type: String,
    enum: ["dot", "arrow", "ring"],
    default: "dot",
  },
  cursorColor: { type: String, default: "#ffffff" },
});

const BlueprintSchema = new mongoose.Schema({
  scenes: [SceneSchema],
  globalStyle: GlobalStyleSchema,
  metadata: {
    duration: { type: Number, default: 0 },
    fps: { type: Number, default: 30 },
    width: { type: Number, default: 1920 },
    height: { type: Number, default: 1080 },
    aspectRatio: { type: String, default: "16:9" },
  },
});

const ExplanationSchema = new mongoose.Schema({
  about: { type: String, default: "" },
  firstFiveSeconds: { type: String, default: "" },
  importantParts: [
    {
      timestamp: Number,
      label: String,
    },
  ],
  tone: {
    type: String,
    enum: ["calm", "confident", "energetic"],
    default: "confident",
  },
});

const ProjectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    format: {
      type: String,
      enum: ["16:9", "9:16"],
      default: "16:9",
    },
    stylePreset: {
      type: String,
      enum: ["clean-saas", "premium-blur", "minimal-launch"],
      default: "clean-saas",
    },
    status: {
      type: String,
      enum: [
        "created",
        "recording",
        "recorded",
        "explaining",
        "explained",
        "planning",
        "planned",
        "editing",
        "rendering",
        "rendered",
        "exported",
      ],
      default: "created",
    },
    recording: {
      videoPath: { type: String, default: "" },
      eventsPath: { type: String, default: "" },
      duration: { type: Number, default: 0 },
      resolution: {
        width: { type: Number, default: 1920 },
        height: { type: Number, default: 1080 },
      },
    },
    explanation: ExplanationSchema,
    blueprint: BlueprintSchema,
    renderedVideoPath: { type: String, default: "" },
    renderFormat: {
      type: String,
      enum: ["mp4", "webm"],
      default: "mp4",
    },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Project ||
  mongoose.model("Project", ProjectSchema);
