"use client";

import styles from "./ProjectHeader.module.scss";

const STATUS_LABELS = {
  created: "Created",
  recording: "Recording",
  recorded: "Recorded",
  explaining: "Explaining",
  explained: "Explained",
  planning: "Planning",
  planned: "Planned",
  editing: "Editing",
  rendering: "Rendering",
  rendered: "Rendered",
  exported: "Exported",
};

export default function ProjectHeader({ name, status, format, preset }) {
  return (
    <div className={styles.header}>
      <div className={styles.left}>
        <h2 className={styles.name}>{name}</h2>
        <div className={styles.meta}>
          {format && <span className={styles.badge}>{format}</span>}
          {preset && (
            <span className={styles.badge}>
              {preset.replace("-", " ")}
            </span>
          )}
          {status && (
            <span className={`${styles.status} ${styles[`status--${status}`]}`}>
              {STATUS_LABELS[status] || status}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
