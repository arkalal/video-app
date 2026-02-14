"use client";

import { forwardRef } from "react";
import styles from "./Input.module.scss";

const Input = forwardRef(
  (
    {
      label,
      error,
      hint,
      icon,
      className = "",
      fullWidth = true,
      ...props
    },
    ref
  ) => {
    return (
      <div
        className={`${styles.wrapper} ${fullWidth ? styles["wrapper--full"] : ""} ${className}`}
      >
        {label && <label className={styles.label}>{label}</label>}
        <div className={`${styles.inputWrapper} ${error ? styles["inputWrapper--error"] : ""}`}>
          {icon && <span className={styles.icon}>{icon}</span>}
          <input
            ref={ref}
            className={`${styles.input} ${icon ? styles["input--with-icon"] : ""}`}
            {...props}
          />
        </div>
        {error && <span className={styles.error}>{error}</span>}
        {hint && !error && <span className={styles.hint}>{hint}</span>}
      </div>
    );
  }
);

Input.displayName = "Input";

export default Input;
