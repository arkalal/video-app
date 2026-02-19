"use client";

import { useState } from "react";
import { RiAddLine, RiCloseLine } from "react-icons/ri";
import { useEditor } from "../EditorContext";
import styles from "./PropStyles.module.scss";

export default function ZoomProps() {
  const { blueprint, updateBlueprintField } = useEditor();
  const zoomKeyframes = blueprint?.zoomKeyframes || [];
  const autoZoomClicks = blueprint?.autoZoomClicks ?? false;
  const autoZoomLevel = blueprint?.autoZoomLevel ?? 1.6;
  const duration = blueprint?.metadata?.duration || 30000;

  function formatTime(ms) {
    const secs = Math.floor(ms / 1000);
    const mins = Math.floor(secs / 60);
    const remainSecs = secs % 60;
    return `${mins}:${remainSecs.toString().padStart(2, "0")}`;
  }

  function addZoom() {
    const lastEnd =
      zoomKeyframes.length > 0 ? zoomKeyframes[zoomKeyframes.length - 1].to : 0;
    const newZoom = {
      id: `zoom-${Date.now()}`,
      from: Math.min(lastEnd + 1000, duration),
      to: Math.min(lastEnd + 4000, duration),
      targetX: 400,
      targetY: 300,
      targetW: 600,
      targetH: 400,
      zoomLevel: 1.8,
      easing: "ease-in-out",
    };
    updateBlueprintField("zoomKeyframes", [...zoomKeyframes, newZoom]);
  }

  function removeZoom(id) {
    updateBlueprintField(
      "zoomKeyframes",
      zoomKeyframes.filter((z) => z.id !== id),
    );
  }

  function updateZoom(id, updates) {
    updateBlueprintField(
      "zoomKeyframes",
      zoomKeyframes.map((z) => (z.id === id ? { ...z, ...updates } : z)),
    );
  }

  return (
    <div>
      <div className={styles.section}>
        <div className={styles.sectionTitle}>Auto-Zoom on Click</div>
        <p
          style={{
            fontSize: "11px",
            color: "#666",
            marginBottom: "12px",
            lineHeight: 1.5,
          }}
        >
          Automatically zoom to cursor position when a click is detected.
        </p>

        <div className={styles.toggle}>
          <span className={styles.toggleLabel}>Enable Auto-Zoom</span>
          <div
            className={`${styles.toggleSwitch} ${autoZoomClicks ? styles.active : ""}`}
            onClick={() =>
              updateBlueprintField("autoZoomClicks", !autoZoomClicks)
            }
          >
            <div className={styles.toggleKnob} />
          </div>
        </div>

        {autoZoomClicks && (
          <div className={styles.field}>
            <span className={styles.label}>Zoom Level</span>
            <div className={styles.sliderRow}>
              <input
                type="range"
                className={styles.slider}
                min="1.2"
                max="2.5"
                step="0.1"
                value={autoZoomLevel}
                onChange={(e) =>
                  updateBlueprintField(
                    "autoZoomLevel",
                    parseFloat(e.target.value),
                  )
                }
              />
              <span className={styles.sliderValue}>{autoZoomLevel}x</span>
            </div>
          </div>
        )}
      </div>

      <div className={styles.section}>
        <div className={styles.sectionTitle}>Manual Zoom Keyframes</div>
        <p
          style={{
            fontSize: "11px",
            color: "#666",
            marginBottom: "12px",
            lineHeight: 1.5,
          }}
        >
          Add custom zoom-in effects to focus on specific areas at specific
          times.
        </p>

        {zoomKeyframes.length === 0 && (
          <div className={styles.emptyState}>
            <p>No zoom keyframes yet. Add one to create a zoom-in effect.</p>
          </div>
        )}

        {zoomKeyframes.map((zoom, idx) => (
          <div key={zoom.id} className={styles.itemCard}>
            <div className={styles.itemHeader}>
              <span className={styles.itemTitle}>Zoom {idx + 1}</span>
              <button
                className={styles.itemRemove}
                onClick={() => removeZoom(zoom.id)}
              >
                <RiCloseLine />
              </button>
            </div>

            <div className={styles.timeRow}>
              <input
                className={styles.timeInput}
                value={formatTime(zoom.from)}
                readOnly
              />
              <span className={styles.timeSep}>→</span>
              <input
                className={styles.timeInput}
                value={formatTime(zoom.to)}
                readOnly
              />
            </div>

            <div className={styles.field}>
              <span className={styles.label}>From (ms)</span>
              <div className={styles.sliderRow}>
                <input
                  type="range"
                  className={styles.slider}
                  min="0"
                  max={duration}
                  step="100"
                  value={zoom.from}
                  onChange={(e) =>
                    updateZoom(zoom.id, { from: parseInt(e.target.value) })
                  }
                />
              </div>
            </div>

            <div className={styles.field}>
              <span className={styles.label}>To (ms)</span>
              <div className={styles.sliderRow}>
                <input
                  type="range"
                  className={styles.slider}
                  min={zoom.from}
                  max={duration}
                  step="100"
                  value={zoom.to}
                  onChange={(e) =>
                    updateZoom(zoom.id, { to: parseInt(e.target.value) })
                  }
                />
              </div>
            </div>

            <div className={styles.field}>
              <span className={styles.label}>Zoom Level</span>
              <div className={styles.sliderRow}>
                <input
                  type="range"
                  className={styles.slider}
                  min="1"
                  max="4"
                  step="0.1"
                  value={zoom.zoomLevel}
                  onChange={(e) =>
                    updateZoom(zoom.id, {
                      zoomLevel: parseFloat(e.target.value),
                    })
                  }
                />
                <span className={styles.sliderValue}>{zoom.zoomLevel}x</span>
              </div>
            </div>

            <div className={styles.field}>
              <span className={styles.label}>Easing</span>
              <select
                className={styles.select}
                value={zoom.easing}
                onChange={(e) =>
                  updateZoom(zoom.id, { easing: e.target.value })
                }
              >
                <option value="ease-in-out">Ease In-Out</option>
                <option value="ease-in">Ease In</option>
                <option value="ease-out">Ease Out</option>
                <option value="spring">Spring</option>
                <option value="linear">Linear</option>
              </select>
            </div>
          </div>
        ))}

        <button className={styles.addBtn} onClick={addZoom}>
          <RiAddLine /> Add Zoom Keyframe
        </button>
      </div>
    </div>
  );
}
