"use client";

import { RiAddLine, RiCloseLine } from "react-icons/ri";
import { useEditor } from "../EditorContext";
import styles from "./PropStyles.module.scss";

export default function HighlightProps() {
  const { blueprint, updateBlueprintField } = useEditor();
  const highlights = blueprint?.highlights || [];
  const duration = blueprint?.metadata?.duration || 30000;

  function formatTime(ms) {
    const secs = Math.floor(ms / 1000);
    const mins = Math.floor(secs / 60);
    const remainSecs = secs % 60;
    return `${mins}:${remainSecs.toString().padStart(2, "0")}`;
  }

  function addHighlight() {
    const lastEnd = highlights.length > 0
      ? highlights[highlights.length - 1].to
      : 0;
    const newHighlight = {
      id: `hl-${Date.now()}`,
      from: Math.min(lastEnd + 500, duration),
      to: Math.min(lastEnd + 3000, duration),
      x: 350,
      y: 250,
      width: 300,
      height: 60,
      borderColor: "#ffffff",
      borderWidth: 2,
      borderRadius: 8,
      fillColor: "rgba(255,255,255,0.05)",
      animation: "fade",
    };
    updateBlueprintField("highlights", [...highlights, newHighlight]);
  }

  function removeHighlight(id) {
    updateBlueprintField(
      "highlights",
      highlights.filter((h) => h.id !== id)
    );
  }

  function updateHighlight(id, updates) {
    updateBlueprintField(
      "highlights",
      highlights.map((h) => (h.id === id ? { ...h, ...updates } : h))
    );
  }

  return (
    <div>
      <div className={styles.section}>
        <div className={styles.sectionTitle}>Animated Highlights</div>
        <p style={{ fontSize: "11px", color: "#666", marginBottom: "12px", lineHeight: 1.5 }}>
          Add animated rectangle highlights to draw attention to UI elements.
        </p>

        {highlights.length === 0 && (
          <div className={styles.emptyState}>
            <p>No highlights yet. Add one to create an animated rectangle overlay.</p>
          </div>
        )}

        {highlights.map((hl, idx) => (
          <div key={hl.id} className={styles.itemCard}>
            <div className={styles.itemHeader}>
              <span className={styles.itemTitle}>Highlight {idx + 1}</span>
              <button
                className={styles.itemRemove}
                onClick={() => removeHighlight(hl.id)}
              >
                <RiCloseLine />
              </button>
            </div>

            <div className={styles.timeRow}>
              <input className={styles.timeInput} value={formatTime(hl.from)} readOnly />
              <span className={styles.timeSep}>→</span>
              <input className={styles.timeInput} value={formatTime(hl.to)} readOnly />
            </div>

            <div className={styles.field}>
              <span className={styles.label}>Start (ms)</span>
              <div className={styles.sliderRow}>
                <input
                  type="range"
                  className={styles.slider}
                  min="0"
                  max={duration}
                  step="100"
                  value={hl.from}
                  onChange={(e) => updateHighlight(hl.id, { from: parseInt(e.target.value) })}
                />
              </div>
            </div>

            <div className={styles.field}>
              <span className={styles.label}>End (ms)</span>
              <div className={styles.sliderRow}>
                <input
                  type="range"
                  className={styles.slider}
                  min={hl.from}
                  max={duration}
                  step="100"
                  value={hl.to}
                  onChange={(e) => updateHighlight(hl.id, { to: parseInt(e.target.value) })}
                />
              </div>
            </div>

            <div className={styles.field}>
              <span className={styles.label}>Border Color</span>
              <div className={styles.colorInput}>
                <div className={styles.colorSwatch}>
                  <input
                    type="color"
                    value={hl.borderColor}
                    onChange={(e) => updateHighlight(hl.id, { borderColor: e.target.value })}
                  />
                </div>
                <input
                  className={`${styles.input} ${styles.colorHex}`}
                  value={hl.borderColor}
                  onChange={(e) => updateHighlight(hl.id, { borderColor: e.target.value })}
                />
              </div>
            </div>

            <div className={styles.field}>
              <span className={styles.label}>Border Width</span>
              <div className={styles.sliderRow}>
                <input
                  type="range"
                  className={styles.slider}
                  min="1"
                  max="6"
                  step="0.5"
                  value={hl.borderWidth}
                  onChange={(e) => updateHighlight(hl.id, { borderWidth: parseFloat(e.target.value) })}
                />
                <span className={styles.sliderValue}>{hl.borderWidth}px</span>
              </div>
            </div>

            <div className={styles.field}>
              <span className={styles.label}>Border Radius</span>
              <div className={styles.sliderRow}>
                <input
                  type="range"
                  className={styles.slider}
                  min="0"
                  max="32"
                  step="1"
                  value={hl.borderRadius}
                  onChange={(e) => updateHighlight(hl.id, { borderRadius: parseInt(e.target.value) })}
                />
                <span className={styles.sliderValue}>{hl.borderRadius}px</span>
              </div>
            </div>

            <div className={styles.field}>
              <span className={styles.label}>Animation</span>
              <select
                className={styles.select}
                value={hl.animation}
                onChange={(e) => updateHighlight(hl.id, { animation: e.target.value })}
              >
                <option value="fade">Fade In</option>
                <option value="scale">Scale In</option>
                <option value="draw">Draw Border</option>
              </select>
            </div>

            <div className={styles.gridRow}>
              <div className={styles.field}>
                <span className={styles.label}>X</span>
                <input
                  className={styles.input}
                  type="number"
                  value={hl.x}
                  onChange={(e) => updateHighlight(hl.id, { x: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div className={styles.field}>
                <span className={styles.label}>Y</span>
                <input
                  className={styles.input}
                  type="number"
                  value={hl.y}
                  onChange={(e) => updateHighlight(hl.id, { y: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>

            <div className={styles.gridRow}>
              <div className={styles.field}>
                <span className={styles.label}>Width</span>
                <input
                  className={styles.input}
                  type="number"
                  value={hl.width}
                  onChange={(e) => updateHighlight(hl.id, { width: parseInt(e.target.value) || 50 })}
                />
              </div>
              <div className={styles.field}>
                <span className={styles.label}>Height</span>
                <input
                  className={styles.input}
                  type="number"
                  value={hl.height}
                  onChange={(e) => updateHighlight(hl.id, { height: parseInt(e.target.value) || 50 })}
                />
              </div>
            </div>
          </div>
        ))}

        <button className={styles.addBtn} onClick={addHighlight}>
          <RiAddLine /> Add Highlight
        </button>
      </div>
    </div>
  );
}
