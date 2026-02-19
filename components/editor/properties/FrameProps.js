"use client";

import { useEditor } from "../EditorContext";
import styles from "./PropStyles.module.scss";

export default function FrameProps() {
  const { blueprint, updateGlobalStyle } = useEditor();
  const frame = blueprint?.globalStyle?.frame || {};

  const cornerRadius = frame.cornerRadius ?? 24;
  const shadow = frame.shadow || "soft";
  const border = frame.border || "none";
  const deviceType = frame.deviceType || "none";

  function updateFrame(updates) {
    updateGlobalStyle({
      frame: { ...frame, ...updates },
    });
  }

  return (
    <div>
      <div className={styles.section}>
        <div className={styles.sectionTitle}>Screen Frame</div>

        <div className={styles.field}>
          <span className={styles.label}>Device Type</span>
          <select
            className={styles.select}
            value={deviceType}
            onChange={(e) => updateFrame({ deviceType: e.target.value })}
          >
            <option value="none">None</option>
            <option value="browser">Browser Chrome</option>
            <option value="macbook">MacBook</option>
          </select>
        </div>

        <div className={styles.field}>
          <span className={styles.label}>Corner Radius</span>
          <div className={styles.sliderRow}>
            <input
              type="range"
              className={styles.slider}
              min="0"
              max="48"
              step="1"
              value={cornerRadius}
              onChange={(e) => updateFrame({ cornerRadius: parseInt(e.target.value) })}
            />
            <span className={styles.sliderValue}>{cornerRadius}px</span>
          </div>
        </div>

        <div className={styles.field}>
          <span className={styles.label}>Shadow</span>
          <select
            className={styles.select}
            value={shadow}
            onChange={(e) => updateFrame({ shadow: e.target.value })}
          >
            <option value="none">None</option>
            <option value="soft">Soft</option>
            <option value="strong">Strong</option>
            <option value="glow">Glow</option>
          </select>
        </div>

        <div className={styles.field}>
          <span className={styles.label}>Border</span>
          <select
            className={styles.select}
            value={border}
            onChange={(e) => updateFrame({ border: e.target.value })}
          >
            <option value="none">None</option>
            <option value="subtle">Subtle</option>
            <option value="strong">Strong</option>
          </select>
        </div>
      </div>
    </div>
  );
}
