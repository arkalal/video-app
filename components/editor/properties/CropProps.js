"use client";

import { useEditor } from "../EditorContext";
import styles from "./PropStyles.module.scss";

export default function CropProps() {
  const { blueprint, updateBlueprintField } = useEditor();
  const crop = blueprint?.crop || {};

  const top = crop.top ?? 0;
  const bottom = crop.bottom ?? 0;
  const left = crop.left ?? 0;
  const right = crop.right ?? 0;

  function updateCrop(updates) {
    updateBlueprintField("crop", { ...crop, ...updates });
  }

  return (
    <div>
      <div className={styles.section}>
        <div className={styles.sectionTitle}>Video Crop</div>
        <p style={{ fontSize: "11px", color: "#666", marginBottom: "12px", lineHeight: 1.5 }}>
          Trim edges of the video to hide browser tabs, address bars, or other unwanted areas.
        </p>

        <div className={styles.field}>
          <span className={styles.label}>Top</span>
          <div className={styles.sliderRow}>
            <input
              type="range"
              className={styles.slider}
              min="0"
              max="300"
              step="1"
              value={top}
              onChange={(e) => updateCrop({ top: parseInt(e.target.value) })}
            />
            <span className={styles.sliderValue}>{top}px</span>
          </div>
        </div>

        <div className={styles.field}>
          <span className={styles.label}>Bottom</span>
          <div className={styles.sliderRow}>
            <input
              type="range"
              className={styles.slider}
              min="0"
              max="300"
              step="1"
              value={bottom}
              onChange={(e) => updateCrop({ bottom: parseInt(e.target.value) })}
            />
            <span className={styles.sliderValue}>{bottom}px</span>
          </div>
        </div>

        <div className={styles.field}>
          <span className={styles.label}>Left</span>
          <div className={styles.sliderRow}>
            <input
              type="range"
              className={styles.slider}
              min="0"
              max="300"
              step="1"
              value={left}
              onChange={(e) => updateCrop({ left: parseInt(e.target.value) })}
            />
            <span className={styles.sliderValue}>{left}px</span>
          </div>
        </div>

        <div className={styles.field}>
          <span className={styles.label}>Right</span>
          <div className={styles.sliderRow}>
            <input
              type="range"
              className={styles.slider}
              min="0"
              max="300"
              step="1"
              value={right}
              onChange={(e) => updateCrop({ right: parseInt(e.target.value) })}
            />
            <span className={styles.sliderValue}>{right}px</span>
          </div>
        </div>
      </div>
    </div>
  );
}
