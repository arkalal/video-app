"use client";

import { forwardRef } from "react";
import styles from "./Slider.module.scss";

const Slider = forwardRef(
  (
    {
      label,
      value,
      onChange,
      min = 0,
      max = 100,
      step = 1,
      showValue = true,
      suffix = "",
      className = "",
      ...props
    },
    ref
  ) => {
    const percentage = ((value - min) / (max - min)) * 100;

    return (
      <div className={`${styles.wrapper} ${className}`}>
        {(label || showValue) && (
          <div className={styles.header}>
            {label && <span className={styles.label}>{label}</span>}
            {showValue && (
              <span className={styles.value}>
                {value}
                {suffix}
              </span>
            )}
          </div>
        )}
        <div className={styles.track}>
          <input
            ref={ref}
            type="range"
            className={styles.input}
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            style={{ "--progress": `${percentage}%` }}
            {...props}
          />
        </div>
      </div>
    );
  }
);

Slider.displayName = "Slider";

export default Slider;
