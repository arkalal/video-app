"use client";

import { RiAddLine, RiCloseLine } from "react-icons/ri";
import { useEditor } from "../EditorContext";
import styles from "./PropStyles.module.scss";

export default function CaptionProps() {
  const { blueprint, updateBlueprintField } = useEditor();
  const captions = blueprint?.captions || [];
  const duration = blueprint?.metadata?.duration || 30000;

  function formatTime(ms) {
    const secs = Math.floor(ms / 1000);
    const mins = Math.floor(secs / 60);
    const remainSecs = secs % 60;
    return `${mins}:${remainSecs.toString().padStart(2, "0")}`;
  }

  function addCaption() {
    const lastEnd = captions.length > 0
      ? captions[captions.length - 1].to
      : 0;
    const newCaption = {
      id: `cap-${Date.now()}`,
      from: Math.min(lastEnd + 200, duration),
      to: Math.min(lastEnd + 3000, duration),
      text: "New caption",
      position: "bottom-center",
      style: "gradient",
      animation: "fade",
      fontSize: "medium",
    };
    updateBlueprintField("captions", [...captions, newCaption]);
  }

  function removeCaption(id) {
    updateBlueprintField(
      "captions",
      captions.filter((c) => c.id !== id)
    );
  }

  function updateCaption(id, updates) {
    updateBlueprintField(
      "captions",
      captions.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
  }

  return (
    <div>
      <div className={styles.section}>
        <div className={styles.sectionTitle}>Captions</div>
        <p style={{ fontSize: "11px", color: "#666", marginBottom: "12px", lineHeight: 1.5 }}>
          Add text overlays to narrate and guide viewers through the demo.
        </p>

        {captions.length === 0 && (
          <div className={styles.emptyState}>
            <p>No captions yet. Add one to overlay text on your demo video.</p>
          </div>
        )}

        {captions.map((cap, idx) => (
          <div key={cap.id} className={styles.itemCard}>
            <div className={styles.itemHeader}>
              <span className={styles.itemTitle}>Caption {idx + 1}</span>
              <button
                className={styles.itemRemove}
                onClick={() => removeCaption(cap.id)}
              >
                <RiCloseLine />
              </button>
            </div>

            <div className={styles.timeRow}>
              <input className={styles.timeInput} value={formatTime(cap.from)} readOnly />
              <span className={styles.timeSep}>→</span>
              <input className={styles.timeInput} value={formatTime(cap.to)} readOnly />
            </div>

            <div className={styles.field}>
              <span className={styles.label}>Text</span>
              <input
                className={styles.input}
                value={cap.text}
                onChange={(e) => updateCaption(cap.id, { text: e.target.value })}
                placeholder="Enter caption text..."
              />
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
                  value={cap.from}
                  onChange={(e) => updateCaption(cap.id, { from: parseInt(e.target.value) })}
                />
              </div>
            </div>

            <div className={styles.field}>
              <span className={styles.label}>End (ms)</span>
              <div className={styles.sliderRow}>
                <input
                  type="range"
                  className={styles.slider}
                  min={cap.from}
                  max={duration}
                  step="100"
                  value={cap.to}
                  onChange={(e) => updateCaption(cap.id, { to: parseInt(e.target.value) })}
                />
              </div>
            </div>

            <div className={styles.field}>
              <span className={styles.label}>Position</span>
              <select
                className={styles.select}
                value={cap.position}
                onChange={(e) => updateCaption(cap.id, { position: e.target.value })}
              >
                <option value="bottom-center">Bottom Center</option>
                <option value="top-center">Top Center</option>
                <option value="top-left">Top Left</option>
                <option value="center">Center</option>
              </select>
            </div>

            <div className={styles.field}>
              <span className={styles.label}>Style</span>
              <select
                className={styles.select}
                value={cap.style}
                onChange={(e) => updateCaption(cap.id, { style: e.target.value })}
              >
                <option value="gradient">Gradient</option>
                <option value="glow">Glow</option>
                <option value="minimal">Minimal</option>
              </select>
            </div>

            <div className={styles.field}>
              <span className={styles.label}>Animation</span>
              <select
                className={styles.select}
                value={cap.animation}
                onChange={(e) => updateCaption(cap.id, { animation: e.target.value })}
              >
                <option value="fade">Fade</option>
                <option value="slide-up">Slide Up</option>
                <option value="typewriter">Typewriter</option>
              </select>
            </div>

            <div className={styles.field}>
              <span className={styles.label}>Size</span>
              <select
                className={styles.select}
                value={cap.fontSize}
                onChange={(e) => updateCaption(cap.id, { fontSize: e.target.value })}
              >
                <option value="small">Small</option>
                <option value="medium">Medium</option>
                <option value="large">Large</option>
              </select>
            </div>
          </div>
        ))}

        <button className={styles.addBtn} onClick={addCaption}>
          <RiAddLine /> Add Caption
        </button>
      </div>
    </div>
  );
}
