"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  RiDashboardLine,
  RiVideoLine,
  RiMicLine,
  RiEditLine,
  RiDownloadLine,
  RiArrowLeftSLine,
} from "react-icons/ri";
import styles from "./Sidebar.module.scss";

const PROJECT_NAV_ITEMS = [
  { label: "Record", icon: <RiVideoLine />, path: "record" },
  { label: "Explain", icon: <RiMicLine />, path: "explain" },
  { label: "Edit", icon: <RiEditLine />, path: "edit" },
  { label: "Export", icon: <RiDownloadLine />, path: "export" },
];

export default function Sidebar({ projectId, projectName }) {
  const pathname = usePathname();

  const isProjectView = !!projectId;

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <Link href="/dashboard">
          <span className={styles.logoText}>DemoForge</span>
        </Link>
      </div>

      <nav className={styles.nav}>
        {!isProjectView && (
          <Link href="/dashboard" className={styles.navItem}>
            <RiDashboardLine />
            <span>Dashboard</span>
          </Link>
        )}

        {isProjectView && (
          <>
            <Link href="/dashboard" className={styles.backLink}>
              <RiArrowLeftSLine />
              <span>All Projects</span>
            </Link>

            {projectName && (
              <div className={styles.projectName}>{projectName}</div>
            )}

            <div className={styles.navGroup}>
              {PROJECT_NAV_ITEMS.map((item, index) => {
                const href = `/project/${projectId}/${item.path}`;
                const isActive = pathname === href;
                const stepNumber = index + 1;

                return (
                  <Link
                    key={item.path}
                    href={href}
                    className={`${styles.navItem} ${isActive ? styles["navItem--active"] : ""}`}
                  >
                    <span className={styles.stepNumber}>{stepNumber}</span>
                    {item.icon}
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.div
                        className={styles.activeIndicator}
                        layoutId="sidebar-active"
                        transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
                      />
                    )}
                  </Link>
                );
              })}
            </div>
          </>
        )}
      </nav>
    </aside>
  );
}
