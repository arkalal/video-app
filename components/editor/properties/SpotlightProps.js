"use client";

import { useEditor } from "../EditorContext";
import styles from "./PropStyles.module.scss";

export default function SpotlightProps() {
  const { blueprint, updateGlobalStyle } = useEditor();
  const gs = blueprint?.globalStyle || {};
  const cursor = gs.cursor || {};

  const spotlightEnabled = gs.cursorStyle === "spotlight";
  const radius = blueprint?.scenes?.[0]?.cursor?.spotlightRadius ?? 150;
  const dim = blueprint?.scenes?.[0]?.cursor?.spotlightDim ?? 0.6;

  function toggleSpotlight() {
    updateGlobalStyle({
      cursorStyle: spotlightEnabled ? "dot" : "spotlight",
    });
  }

  return (
    <div>
      <div className={styles.section}>
        <div className={styles.sectionTitle}>Cursor Spotlight</div>
        <p style={{ fontSize: "11px", color: "#666", marginBottom: "12px", lineHeight: 1.5 }}>
          Creates a spotlight mask that follows the cursor, dimming everything outside.
        </p>

        <div className={styles.toggle}>
          <span className={styles.toggleLabel}>Enable Spotlight</span>
          <div
            className={`${styles.toggleSwitch} ${spotlightEnabled ? styles.active : ""}`}
            onClick={toggleSpotlight}
          >
            <div className={styles.toggleKnob} />
          </div>
        </div>

        {spotlightEnabled && (
          <>
            <div className={styles.field}>
              <span className={styles.label}>Radius</span>
              <div className={styles.sliderRow}>
                <input
                  type="range"
                  className={styles.slider}
                  min="50"
                  max="400"
                  step="10"
                  value={radius}
                  readOnly
                />
                <span className={styles.sliderValue}>{radius}px</span>
              </div>
            </div>

            <div className={styles.field}>
              <span className={styles.label}>Dim Opacity</span>
              <div className={styles.sliderRow}>
                <input
                  type="range"
                  className={styles.slider}
                  min="0.1"
                  max="0.9"
                  step="0.05"
                  value={dim}
                  readOnly
                />
                <span className={styles.sliderValue}>{(dim * 100).toFixed(0)}%</span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
