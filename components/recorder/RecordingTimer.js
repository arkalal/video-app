"use client";

import { useState, useEffect } from "react";
import styles from "./RecordingTimer.module.scss";

export default function RecordingTimer({
  isRecording,
  isPaused,
  onElapsedChange,
}) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!isRecording) {
      return;
    }

    if (isPaused) {
      return;
    }

    const id = setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 1;
        if (onElapsedChange) onElapsedChange(next);
        return next;
      });
    }, 1000);

    return () => clearInterval(id);
  }, [isRecording, isPaused, onElapsedChange]);

  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }

  return (
    <div
      className={`${styles.timer} ${isRecording ? styles["timer--active"] : ""}`}
    >
      {isRecording && <span className={styles.dot} />}
      <span className={styles.time}>{formatTime(elapsed)}</span>
    </div>
  );
}
