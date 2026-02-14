"use client";

import styles from "./RadioGroup.module.scss";

export default function RadioGroup({
  label,
  options = [],
  value,
  onChange,
  name,
  className = "",
}) {
  return (
    <div className={`${styles.wrapper} ${className}`}>
      {label && <span className={styles.label}>{label}</span>}
      <div className={styles.options}>
        {options.map((opt) => (
          <label
            key={opt.value}
            className={`${styles.option} ${value === opt.value ? styles["option--active"] : ""}`}
          >
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={value === opt.value}
              onChange={(e) => onChange(e.target.value)}
              className={styles.radio}
            />
            {opt.icon && <span className={styles.optionIcon}>{opt.icon}</span>}
            <span className={styles.optionLabel}>{opt.label}</span>
            {opt.description && (
              <span className={styles.optionDesc}>{opt.description}</span>
            )}
          </label>
        ))}
      </div>
    </div>
  );
}
