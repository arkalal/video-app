"use client";

import styles from "./Progress.module.scss";

export default function Progress({
  value = 0,
  max = 100,
  label,
  showPercentage = true,
  size = "md",
  className = "",
}) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  return (
    <div className={`${styles.wrapper} ${className}`}>
      {(label || showPercentage) && (
        <div className={styles.header}>
          {label && <span className={styles.label}>{label}</span>}
          {showPercentage && (
            <span className={styles.percentage}>{Math.round(percentage)}%</span>
          )}
        </div>
      )}
      <div className={`${styles.track} ${styles[`track--${size}`]}`}>
        <div
          className={styles.fill}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
