"use client";

import { RiAddLine, RiCloseLine } from "react-icons/ri";
import { useEditor } from "../EditorContext";
import styles from "./PropStyles.module.scss";

export default function BlurProps() {
  const { blueprint, updateBlueprintField } = useEditor();
  const blurRegions = blueprint?.blurRegions || [];
  const duration = blueprint?.metadata?.duration || 30000;

  function formatTime(ms) {
    const secs = Math.floor(ms / 1000);
    const mins = Math.floor(secs / 60);
    const remainSecs = secs % 60;
    return `${mins}:${remainSecs.toString().padStart(2, "0")}`;
  }

  function addBlurRegion() {
    const lastEnd = blurRegions.length > 0
      ? blurRegions[blurRegions.length - 1].to
      : 0;
    const newRegion = {
      id: `blur-${Date.now()}`,
      from: Math.min(lastEnd + 500, duration),
      to: Math.min(lastEnd + 4000, duration),
      x: 300,
      y: 200,
      width: 500,
      height: 350,
      blurAmount: 12,
      dimOpacity: 0.4,
      borderRadius: 12,
    };
    updateBlueprintField("blurRegions", [...blurRegions, newRegion]);
  }

  function removeRegion(id) {
    updateBlueprintField(
      "blurRegions",
      blurRegions.filter((r) => r.id !== id)
    );
  }

  function updateRegion(id, updates) {
    updateBlueprintField(
      "blurRegions",
      blurRegions.map((r) => (r.id === id ? { ...r, ...updates } : r))
    );
  }

  return (
    <div>
      <div className={styles.section}>
        <div className={styles.sectionTitle}>Blur Regions</div>
        <p style={{ fontSize: "11px", color: "#666", marginBottom: "12px", lineHeight: 1.5 }}>
          Blur everything except a focused region to draw attention to specific UI elements.
        </p>

        {blurRegions.length === 0 && (
          <div className={styles.emptyState}>
            <p>No blur regions yet. Add one to create a focus spotlight effect.</p>
          </div>
        )}

        {blurRegions.map((region, idx) => (
          <div key={region.id} className={styles.itemCard}>
            <div className={styles.itemHeader}>
              <span className={styles.itemTitle}>Region {idx + 1}</span>
              <button
                className={styles.itemRemove}
                onClick={() => removeRegion(region.id)}
              >
                <RiCloseLine />
              </button>
            </div>

            <div className={styles.timeRow}>
              <input className={styles.timeInput} value={formatTime(region.from)} readOnly />
              <span className={styles.timeSep}>→</span>
              <input className={styles.timeInput} value={formatTime(region.to)} readOnly />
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
                  value={region.from}
                  onChange={(e) => updateRegion(region.id, { from: parseInt(e.target.value) })}
                />
              </div>
            </div>

            <div className={styles.field}>
              <span className={styles.label}>End (ms)</span>
              <div className={styles.sliderRow}>
                <input
                  type="range"
                  className={styles.slider}
                  min={region.from}
                  max={duration}
                  step="100"
                  value={region.to}
                  onChange={(e) => updateRegion(region.id, { to: parseInt(e.target.value) })}
                />
              </div>
            </div>

            <div className={styles.field}>
              <span className={styles.label}>Blur Amount</span>
              <div className={styles.sliderRow}>
                <input
                  type="range"
                  className={styles.slider}
                  min="2"
                  max="30"
                  step="1"
                  value={region.blurAmount}
                  onChange={(e) => updateRegion(region.id, { blurAmount: parseInt(e.target.value) })}
                />
                <span className={styles.sliderValue}>{region.blurAmount}px</span>
              </div>
            </div>

            <div className={styles.field}>
              <span className={styles.label}>Dim Opacity</span>
              <div className={styles.sliderRow}>
                <input
                  type="range"
                  className={styles.slider}
                  min="0"
                  max="0.8"
                  step="0.05"
                  value={region.dimOpacity}
                  onChange={(e) => updateRegion(region.id, { dimOpacity: parseFloat(e.target.value) })}
                />
                <span className={styles.sliderValue}>{(region.dimOpacity * 100).toFixed(0)}%</span>
              </div>
            </div>

            <div className={styles.gridRow}>
              <div className={styles.field}>
                <span className={styles.label}>X</span>
                <input
                  className={styles.input}
                  type="number"
                  value={region.x}
                  onChange={(e) => updateRegion(region.id, { x: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div className={styles.field}>
                <span className={styles.label}>Y</span>
                <input
                  className={styles.input}
                  type="number"
                  value={region.y}
                  onChange={(e) => updateRegion(region.id, { y: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>

            <div className={styles.gridRow}>
              <div className={styles.field}>
                <span className={styles.label}>Width</span>
                <input
                  className={styles.input}
                  type="number"
                  value={region.width}
                  onChange={(e) => updateRegion(region.id, { width: parseInt(e.target.value) || 100 })}
                />
              </div>
              <div className={styles.field}>
                <span className={styles.label}>Height</span>
                <input
                  className={styles.input}
                  type="number"
                  value={region.height}
                  onChange={(e) => updateRegion(region.id, { height: parseInt(e.target.value) || 100 })}
                />
              </div>
            </div>
          </div>
        ))}

        <button className={styles.addBtn} onClick={addBlurRegion}>
          <RiAddLine /> Add Blur Region
        </button>
      </div>
    </div>
  );
}
