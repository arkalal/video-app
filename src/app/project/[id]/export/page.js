"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { RiAlertLine } from "react-icons/ri";
import TopBar from "../../../../../components/layout/TopBar";
import ExportPanel from "../../../../../components/export/ExportPanel";
import RenderProgress from "../../../../../components/export/RenderProgress";
import DownloadButton from "../../../../../components/export/DownloadButton";
import RemotionPreview from "../../../../../components/editor/RemotionPreview";
import { useToast } from "../../../../../components/ui/Toast";
import styles from "./page.module.scss";

export default function ExportPage() {
  const params = useParams();
  const toast = useToast();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [format, setFormat] = useState("mp4");
  const [renderStatus, setRenderStatus] = useState("idle");
  const [renderProgress, setRenderProgress] = useState(0);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    async function loadProject() {
      try {
        const res = await fetch(`/api/projects/${params.id}`);
        const data = await res.json();
        if (data.success) {
          setProject(data.data);
          if (data.data.status === "rendered" || data.data.status === "exported") {
            setRenderStatus("complete");
            setRenderProgress(100);
          }
        }
      } catch (err) {
        console.error("Failed to load project:", err);
      } finally {
        setLoading(false);
      }
    }
    if (params.id) loadProject();
  }, [params.id]);

  useEffect(() => {
    async function loadEvents() {
      try {
        const res = await fetch(`/uploads/${params.id}/events.json`);
        if (res.ok) {
          const data = await res.json();
          setEvents(data.events || []);
        }
      } catch (err) {
        console.error("Failed to load events:", err);
      }
    }
    if (params.id) loadEvents();
  }, [params.id]);

  async function handleExport() {
    setRenderStatus("queued");
    setRenderProgress(0);

    try {
      const res = await fetch("/api/render", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: params.id,
          format,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setRenderStatus("rendering");
        toast.info("Render job queued");

        // Simulate progress for now (Phase 8 will add real BullMQ progress)
        let progress = 0;
        const interval = setInterval(() => {
          progress += Math.random() * 15;
          if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            setRenderStatus("complete");
            toast.success("Video rendered successfully!");
          }
          setRenderProgress(Math.min(progress, 100));
        }, 800);
      } else {
        setRenderStatus("error");
        toast.error(data.error || "Failed to start render");
      }
    } catch (err) {
      console.error("Failed to export:", err);
      setRenderStatus("error");
      toast.error("Failed to start render");
    }
  }

  if (loading) {
    return (
      <>
        <TopBar title="Export" subtitle="Render and download your demo" />
        <div className={styles.loading}>
          <div className={styles.spinner} />
          <p>Loading project...</p>
        </div>
      </>
    );
  }

  const hasBlueprint = project?.blueprint?.scenes?.length > 0;
  const videoSrc = `/uploads/${params.id}/recording.webm`;

  return (
    <>
      <TopBar title="Export" subtitle="Render and download your demo" />

      <div className={styles.content}>
        {!hasBlueprint && (
          <motion.div
            className={styles.warning}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <RiAlertLine />
            <span>No blueprint found. Go back to the Edit step to generate one first.</span>
          </motion.div>
        )}

        <div className={styles.grid}>
          <div className={styles.previewCol}>
            {hasBlueprint && (
              <RemotionPreview
                blueprint={project.blueprint}
                events={events}
                videoSrc={videoSrc}
                preset={project?.stylePreset || "clean-saas"}
              />
            )}
          </div>

          <div className={styles.sideCol}>
            <ExportPanel
              format={format}
              onFormatChange={setFormat}
              onExport={handleExport}
              exporting={renderStatus === "rendering" || renderStatus === "queued"}
              disabled={!hasBlueprint}
            />

            {renderStatus !== "idle" && (
              <RenderProgress
                status={renderStatus}
                progress={renderProgress}
              />
            )}

            {renderStatus === "complete" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <DownloadButton
                  projectId={params.id}
                  format={format}
                />
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
