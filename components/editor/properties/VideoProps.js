"use client";

import { useEditor } from "../EditorContext";
import styles from "./PropStyles.module.scss";

export default function VideoProps() {
  const { blueprint, videoSrc } = useEditor();
  const meta = blueprint?.metadata || {};

  const durationSec = ((meta.duration || 0) / 1000).toFixed(1);

  return (
    <div>
      <div className={styles.section}>
        <div className={styles.sectionTitle}>Video Info</div>
        <div className={styles.field}>
          <span className={styles.label}>Source</span>
          <input
            className={styles.input}
            value={videoSrc || "No video loaded"}
            readOnly
          />
        </div>
        <div className={styles.field}>
          <span className={styles.label}>Resolution</span>
          <input
            className={styles.input}
            value={`${meta.width || 1920} x ${meta.height || 1080}`}
            readOnly
          />
        </div>
        <div className={styles.field}>
          <span className={styles.label}>Duration</span>
          <input
            className={styles.input}
            value={`${durationSec}s`}
            readOnly
          />
        </div>
        <div className={styles.field}>
          <span className={styles.label}>FPS</span>
          <input
            className={styles.input}
            value={meta.fps || 30}
            readOnly
          />
        </div>
      </div>
    </div>
  );
}
