"use client";

import Progress from "../ui/Progress";
import styles from "./RenderProgress.module.scss";

export default function RenderProgress({ status, progress = 0 }) {
  const statusMessages = {
    idle: "Ready to export",
    queued: "Queued for rendering...",
    rendering: "Rendering your demo...",
    encoding: "Encoding video...",
    complete: "Render complete!",
    error: "Render failed",
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.status}>
        {status === "rendering" && <div className={styles.spinner} />}
        {status === "complete" && <div className={styles.checkmark}>✓</div>}
        {status === "error" && <div className={styles.errorIcon}>✕</div>}
        <span className={styles.statusText}>
          {statusMessages[status] || statusMessages.idle}
        </span>
      </div>

      {(status === "rendering" || status === "encoding" || status === "complete") && (
        <Progress
          value={progress}
          max={100}
          size="md"
          label={status === "complete" ? "Done" : "Progress"}
        />
      )}
    </div>
  );
}
