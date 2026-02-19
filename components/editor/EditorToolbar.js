"use client";

import { useRouter } from "next/navigation";
import { useState, useCallback } from "react";
import {
  RiArrowLeftSLine,
  RiArrowGoBackLine,
  RiArrowGoForwardLine,
  RiDownloadLine,
  RiMovieLine,
} from "react-icons/ri";
import { useEditor } from "./EditorContext";
import styles from "./EditorToolbar.module.scss";

export default function EditorToolbar() {
  const router = useRouter();
  const { blueprint, projectId, undo, redo, undoStack, redoStack, isDirty } =
    useEditor();
  const [saving, setSaving] = useState(false);

  const handleSave = useCallback(async () => {
    if (!blueprint || !projectId) return;
    setSaving(true);
    try {
      await fetch(`/api/projects/${projectId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          blueprint,
          status: "editing",
        }),
      });
    } catch (err) {
      console.error("Failed to save:", err);
    } finally {
      setSaving(false);
    }
  }, [blueprint, projectId]);

  const handleExport = useCallback(() => {
    handleSave().then(() => {
      router.push(`/project/${projectId}/export`);
    });
  }, [handleSave, router, projectId]);

  return (
    <div className={styles.toolbar}>
      <div className={styles.left}>
        <button
          className={styles.backBtn}
          onClick={() => router.push("/dashboard")}
        >
          <RiArrowLeftSLine />
          <span>Back</span>
        </button>

        <div className={styles.divider} />

        <div className={styles.titleWrapper}>
          <RiMovieLine />
          <span className={styles.title}>Product Launch</span>
        </div>
      </div>

      <div className={styles.center}>
        <button
          className={styles.iconBtn}
          onClick={undo}
          disabled={undoStack.length === 0}
          title="Undo"
        >
          <RiArrowGoBackLine />
        </button>
        <button
          className={styles.iconBtn}
          onClick={redo}
          disabled={redoStack.length === 0}
          title="Redo"
        >
          <RiArrowGoForwardLine />
        </button>
        {isDirty && (
          <button
            className={styles.saveBtn}
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? "Saving..." : "Save"}
          </button>
        )}
      </div>

      <div className={styles.right}>
        <button className={styles.exportBtn} onClick={handleExport}>
          <RiDownloadLine />
          <span>Export</span>
        </button>
      </div>
    </div>
  );
}
