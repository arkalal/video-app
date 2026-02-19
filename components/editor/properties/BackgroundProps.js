"use client";

import { useEditor } from "../EditorContext";
import styles from "./PropStyles.module.scss";

export default function BackgroundProps() {
  const { blueprint, updateGlobalStyle } = useEditor();
  const bg = blueprint?.globalStyle?.background || {};

  const bgType = bg.type || "gradient";
  const colors = bg.colors || ["#0a0a0a", "#1a1a2e"];
  const direction = bg.direction || "135deg";
  const noise = bg.noise || false;
  const noiseOpacity = bg.noiseOpacity || 0.04;

  function updateBg(updates) {
    updateGlobalStyle({
      background: { ...bg, ...updates },
    });
  }

  return (
    <div>
      <div className={styles.section}>
        <div className={styles.sectionTitle}>Background</div>

        <div className={styles.field}>
          <span className={styles.label}>Type</span>
          <select
            className={styles.select}
            value={bgType}
            onChange={(e) => updateBg({ type: e.target.value })}
          >
            <option value="solid">Solid</option>
            <option value="gradient">Gradient</option>
          </select>
        </div>

        <div className={styles.field}>
          <span className={styles.label}>Color 1</span>
          <div className={styles.colorInput}>
            <div className={styles.colorSwatch}>
              <input
                type="color"
                value={colors[0] || "#0a0a0a"}
                onChange={(e) => {
                  const newColors = [...colors];
                  newColors[0] = e.target.value;
                  updateBg({ colors: newColors });
                }}
              />
            </div>
            <input
              className={`${styles.input} ${styles.colorHex}`}
              value={colors[0] || "#0a0a0a"}
              onChange={(e) => {
                const newColors = [...colors];
                newColors[0] = e.target.value;
                updateBg({ colors: newColors });
              }}
            />
          </div>
        </div>

        {bgType === "gradient" && (
          <>
            <div className={styles.field}>
              <span className={styles.label}>Color 2</span>
              <div className={styles.colorInput}>
                <div className={styles.colorSwatch}>
                  <input
                    type="color"
                    value={colors[1] || "#1a1a2e"}
                    onChange={(e) => {
                      const newColors = [...colors];
                      newColors[1] = e.target.value;
                      updateBg({ colors: newColors });
                    }}
                  />
                </div>
                <input
                  className={`${styles.input} ${styles.colorHex}`}
                  value={colors[1] || "#1a1a2e"}
                  onChange={(e) => {
                    const newColors = [...colors];
                    newColors[1] = e.target.value;
                    updateBg({ colors: newColors });
                  }}
                />
              </div>
            </div>

            <div className={styles.field}>
              <span className={styles.label}>Direction</span>
              <select
                className={styles.select}
                value={direction}
                onChange={(e) => updateBg({ direction: e.target.value })}
              >
                <option value="0deg">Top to Bottom</option>
                <option value="90deg">Left to Right</option>
                <option value="135deg">Diagonal ↘</option>
                <option value="180deg">Bottom to Top</option>
                <option value="225deg">Diagonal ↗</option>
                <option value="270deg">Right to Left</option>
                <option value="315deg">Diagonal ↖</option>
                <option value="45deg">Diagonal ↙</option>
              </select>
            </div>
          </>
        )}

        <div className={styles.toggle}>
          <span className={styles.toggleLabel}>Noise Texture</span>
          <div
            className={`${styles.toggleSwitch} ${noise ? styles.active : ""}`}
            onClick={() => updateBg({ noise: !noise })}
          >
            <div className={styles.toggleKnob} />
          </div>
        </div>

        {noise && (
          <div className={styles.field}>
            <span className={styles.label}>Noise Opacity</span>
            <div className={styles.sliderRow}>
              <input
                type="range"
                className={styles.slider}
                min="0"
                max="0.2"
                step="0.01"
                value={noiseOpacity}
                onChange={(e) => updateBg({ noiseOpacity: parseFloat(e.target.value) })}
              />
              <span className={styles.sliderValue}>{(noiseOpacity * 100).toFixed(0)}%</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
