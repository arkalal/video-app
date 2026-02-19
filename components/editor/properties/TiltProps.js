"use client";

import { useEditor } from "../EditorContext";
import styles from "./PropStyles.module.scss";

export default function TiltProps() {
  const { blueprint, updateBlueprintField } = useEditor();
  const tilt = blueprint?.tilt || {};

  const enabled = tilt.enabled || false;
  const rotateX = tilt.rotateX ?? 0;
  const rotateY = tilt.rotateY ?? 0;
  const perspective = tilt.perspective ?? 1000;

  function updateTilt(updates) {
    updateBlueprintField("tilt", { ...tilt, ...updates });
  }

  return (
    <div>
      <div className={styles.section}>
        <div className={styles.sectionTitle}>3D Tilt</div>

        <div className={styles.toggle}>
          <span className={styles.toggleLabel}>Enable 3D Tilt</span>
          <div
            className={`${styles.toggleSwitch} ${enabled ? styles.active : ""}`}
            onClick={() => updateTilt({ enabled: !enabled })}
          >
            <div className={styles.toggleKnob} />
          </div>
        </div>

        {enabled && (
          <>
            <div className={styles.field}>
              <span className={styles.label}>Rotate X</span>
              <div className={styles.sliderRow}>
                <input
                  type="range"
                  className={styles.slider}
                  min="-30"
                  max="30"
                  step="1"
                  value={rotateX}
                  onChange={(e) => updateTilt({ rotateX: parseInt(e.target.value) })}
                />
                <span className={styles.sliderValue}>{rotateX}°</span>
              </div>
            </div>

            <div className={styles.field}>
              <span className={styles.label}>Rotate Y</span>
              <div className={styles.sliderRow}>
                <input
                  type="range"
                  className={styles.slider}
                  min="-30"
                  max="30"
                  step="1"
                  value={rotateY}
                  onChange={(e) => updateTilt({ rotateY: parseInt(e.target.value) })}
                />
                <span className={styles.sliderValue}>{rotateY}°</span>
              </div>
            </div>

            <div className={styles.field}>
              <span className={styles.label}>Perspective</span>
              <div className={styles.sliderRow}>
                <input
                  type="range"
                  className={styles.slider}
                  min="400"
                  max="2000"
                  step="50"
                  value={perspective}
                  onChange={(e) => updateTilt({ perspective: parseInt(e.target.value) })}
                />
                <span className={styles.sliderValue}>{perspective}</span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
