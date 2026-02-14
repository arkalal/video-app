"use client";

import Select from "../ui/Select";
import Input from "../ui/Input";
import styles from "./SceneCard.module.scss";

const CAMERA_OPTIONS = [
  { value: "static", label: "Static" },
  { value: "slow-zoom-in", label: "Slow Zoom In" },
  { value: "zoom-to-cursor", label: "Zoom to Cursor" },
  { value: "pan-left", label: "Pan Left" },
  { value: "pan-right", label: "Pan Right" },
  { value: "pull-back", label: "Pull Back" },
];

const TRANSITION_OPTIONS = [
  { value: "fade", label: "Fade" },
  { value: "slide-left", label: "Slide Left" },
  { value: "slide-up", label: "Slide Up" },
  { value: "cut", label: "Cut" },
];

const ACTION_OPTIONS = [
  { value: "intro", label: "Intro" },
  { value: "focus", label: "Focus" },
  { value: "highlight", label: "Highlight" },
  { value: "transition", label: "Transition" },
  { value: "outro", label: "Outro" },
];

export default function SceneCard({ scene, index, onChange }) {
  function handleChange(field, value) {
    onChange(index, { ...scene, [field]: value });
  }

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <span className={styles.sceneNum}>Scene {index + 1}</span>
        <span className={styles.frames}>
          {scene.from} → {scene.to}
        </span>
      </div>

      <div className={styles.fields}>
        <Input
          label="Caption"
          placeholder="Caption text..."
          value={scene.caption || ""}
          onChange={(e) => handleChange("caption", e.target.value)}
        />

        <div className={styles.row}>
          <Select
            label="Action"
            options={ACTION_OPTIONS}
            value={scene.action || "focus"}
            onChange={(e) => handleChange("action", e.target.value)}
          />
          <Select
            label="Camera"
            options={CAMERA_OPTIONS}
            value={scene.camera || "static"}
            onChange={(e) => handleChange("camera", e.target.value)}
          />
        </div>

        <Select
          label="Transition"
          options={TRANSITION_OPTIONS}
          value={scene.transition || "fade"}
          onChange={(e) => handleChange("transition", e.target.value)}
        />
      </div>
    </div>
  );
}
