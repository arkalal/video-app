"use client";

import styles from "./TopBar.module.scss";

export default function TopBar({ title, subtitle, actions }) {
  return (
    <header className={styles.topbar}>
      <div className={styles.info}>
        {title && <h1 className={styles.title}>{title}</h1>}
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
    </header>
  );
}
