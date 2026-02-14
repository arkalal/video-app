"use client";

import { useState } from "react";
import { RiAddLine, RiCloseLine } from "react-icons/ri";
import Button from "../ui/Button";
import styles from "./ImportanceMarker.module.scss";

export default function ImportanceMarker({ markers = [], onChange, duration = 0 }) {
  const [label, setLabel] = useState("");
  const [timestamp, setTimestamp] = useState(0);

  function handleAdd() {
    if (!label.trim()) return;
    const newMarkers = [
      ...markers,
      { label: label.trim(), timestamp: Number(timestamp) },
    ];
    onChange(newMarkers);
    setLabel("");
    setTimestamp(0);
  }

  function handleRemove(index) {
    const newMarkers = markers.filter((_, i) => i !== index);
    onChange(newMarkers);
  }

  function formatTime(ms) {
    const secs = Math.floor(ms / 1000);
    const mins = Math.floor(secs / 60);
    const remainSecs = secs % 60;
    return `${mins}:${remainSecs.toString().padStart(2, "0")}`;
  }

  const maxMs = duration || 300000;

  return (
    <div className={styles.wrapper}>
      <label className={styles.label}>Important Moments</label>
      <p className={styles.hint}>
        Mark the key moments viewers should pay attention to
      </p>

      {markers.length > 0 && (
        <div className={styles.markers}>
          {markers.map((marker, index) => (
            <div key={index} className={styles.marker}>
              <span className={styles.markerTime}>{formatTime(marker.timestamp)}</span>
              <span className={styles.markerLabel}>{marker.label}</span>
              <button
                className={styles.markerRemove}
                onClick={() => handleRemove(index)}
              >
                <RiCloseLine />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className={styles.addRow}>
        <input
          type="text"
          className={styles.input}
          placeholder="e.g. Click on create button"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        />
        <div className={styles.timeInput}>
          <input
            type="range"
            min={0}
            max={maxMs}
            step={1000}
            value={timestamp}
            onChange={(e) => setTimestamp(Number(e.target.value))}
            className={styles.slider}
          />
          <span className={styles.timeValue}>{formatTime(timestamp)}</span>
        </div>
        <Button
          variant="secondary"
          size="sm"
          icon={<RiAddLine />}
          onClick={handleAdd}
          disabled={!label.trim()}
        >
          Add
        </Button>
      </div>
    </div>
  );
}
