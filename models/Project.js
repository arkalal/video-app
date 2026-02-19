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
    type: mongoose.Schema.Types.Mixed,
    default: "static",
  },
  focus: {
    type: String,
    enum: ["cursor-click", "region", "full-screen"],
    default: "full-screen",
  },
  highlight: { type: String, default: "" },
  caption: { type: mongoose.Schema.Types.Mixed, default: "" },
  captionPosition: {
    type: String,
    enum: ["bottom-center", "top-left", "top-center", "center"],
    default: "bottom-center",
  },
  transition: {
    type: mongoose.Schema.Types.Mixed,
    default: "fade",
  },
  cursor: {
    style: { type: String, default: "dot" },
    color: { type: String, default: "#ffffff" },
    showRipple: { type: Boolean, default: true },
    showTrail: { type: Boolean, default: false },
    spotlightRadius: { type: Number, default: 150 },
    spotlightDim: { type: Number, default: 0.6 },
  },
  perspective: {
    enabled: { type: Boolean, default: false },
    rotateX: { type: Number, default: 0 },
    rotateY: { type: Number, default: 0 },
    scale: { type: Number, default: 1 },
  },
});

const GlobalStyleSchema = new mongoose.Schema({
  preset: {
    type: String,
    enum: ["clean-saas", "premium-blur", "minimal-launch", "product-launch"],
    default: "clean-saas",
  },
  blurBackground: { type: Boolean, default: true },
  cornerRadius: { type: Number, default: 24 },
  shadow: {
    type: String,
    enum: ["none", "soft", "strong", "glow"],
    default: "soft",
  },
  font: { type: String, default: "Geist" },
  cursorStyle: {
    type: String,
    enum: ["dot", "arrow", "ring", "spotlight"],
    default: "dot",
  },
  cursorColor: { type: String, default: "#ffffff" },
  background: {
    type: { type: String, default: "solid" },
    colors: [{ type: String }],
    direction: { type: String, default: "135deg" },
    noise: { type: Boolean, default: false },
    noiseOpacity: { type: Number, default: 0.04 },
  },
  frame: {
    cornerRadius: { type: Number, default: 24 },
    shadow: { type: String, default: "soft" },
    border: { type: String, default: "none" },
    deviceType: { type: String, default: "none" },
  },
  cursor: {
    style: { type: String, default: "dot" },
    color: { type: String, default: "#ffffff" },
    rippleColor: { type: String, default: "#ffffff" },
    size: { type: Number, default: 12 },
  },
  typography: {
    font: { type: String, default: "Geist" },
    captionSize: { type: String, default: "medium" },
    gradientText: { type: Boolean, default: false },
  },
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
  crop: {
    top: { type: Number, default: 0 },
    bottom: { type: Number, default: 0 },
    left: { type: Number, default: 0 },
    right: { type: Number, default: 0 },
  },
  tilt: {
    enabled: { type: Boolean, default: false },
    rotateX: { type: Number, default: 0 },
    rotateY: { type: Number, default: 0 },
    perspective: { type: Number, default: 1000 },
  },
  zoomKeyframes: [{ type: mongoose.Schema.Types.Mixed }],
  blurRegions: [{ type: mongoose.Schema.Types.Mixed }],
  highlights: [{ type: mongoose.Schema.Types.Mixed }],
  cursorPath: [{ type: mongoose.Schema.Types.Mixed }],
  captions: [{ type: mongoose.Schema.Types.Mixed }],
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
      enum: ["clean-saas", "premium-blur", "minimal-launch", "product-launch"],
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
  },
);

export default mongoose.models.Project ||
  mongoose.model("Project", ProjectSchema);
