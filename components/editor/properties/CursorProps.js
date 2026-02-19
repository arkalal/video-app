"use client";

import { useEditor } from "../EditorContext";
import styles from "./PropStyles.module.scss";

const CURSOR_STYLES = [
  { value: "dot", label: "Dot", preview: "●" },
  { value: "arrow", label: "Arrow", preview: "➤" },
  { value: "ring", label: "Ring", preview: "◯" },
  { value: "hand", label: "Hand Pointer", preview: "☝" },
];

export default function CursorProps() {
  const { blueprint, updateGlobalStyle } = useEditor();
  const cursor = blueprint?.globalStyle?.cursor || {};

  const cursorStyle = cursor.style || "dot";
  const color = cursor.color || "#ffffff";
  const rippleColor = cursor.rippleColor || "#ffffff";
  const size = cursor.size ?? 12;

  const showRipple = blueprint?.scenes?.[0]?.cursor?.showRipple ?? true;
  const showTrail = blueprint?.scenes?.[0]?.cursor?.showTrail ?? false;

  function updateCursor(updates) {
    updateGlobalStyle({
      cursor: { ...cursor, ...updates },
    });
  }

  return (
    <div>
      <div className={styles.section}>
        <div className={styles.sectionTitle}>Cursor Style</div>

        <div className={styles.field}>
          <span className={styles.label}>Style</span>
          <select
            className={styles.select}
            value={cursorStyle}
            onChange={(e) => updateCursor({ style: e.target.value })}
          >
            {CURSOR_STYLES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.preview} {s.label}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <span className={styles.label}>Color</span>
          <div className={styles.colorInput}>
            <div className={styles.colorSwatch}>
              <input
                type="color"
                value={color}
                onChange={(e) => updateCursor({ color: e.target.value })}
              />
            </div>
            <input
              className={`${styles.input} ${styles.colorHex}`}
              value={color}
              onChange={(e) => updateCursor({ color: e.target.value })}
            />
          </div>
        </div>

        <div className={styles.field}>
          <span className={styles.label}>Size</span>
          <div className={styles.sliderRow}>
            <input
              type="range"
              className={styles.slider}
              min="6"
              max="32"
              step="1"
              value={size}
              onChange={(e) => updateCursor({ size: parseInt(e.target.value) })}
            />
            <span className={styles.sliderValue}>{size}px</span>
          </div>
        </div>
      </div>

      <div className={styles.section}>
        <div className={styles.sectionTitle}>Click Effects</div>

        <div className={styles.field}>
          <span className={styles.label}>Ripple Color</span>
          <div className={styles.colorInput}>
            <div className={styles.colorSwatch}>
              <input
                type="color"
                value={rippleColor}
                onChange={(e) => updateCursor({ rippleColor: e.target.value })}
              />
            </div>
            <input
              className={`${styles.input} ${styles.colorHex}`}
              value={rippleColor}
              onChange={(e) => updateCursor({ rippleColor: e.target.value })}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
