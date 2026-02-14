"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { RiMagicLine, RiRefreshLine, RiArrowRightLine } from "react-icons/ri";
import TopBar from "../../../../../components/layout/TopBar";
import Button from "../../../../../components/ui/Button";
import RemotionPreview from "../../../../../components/editor/RemotionPreview";
import TimelineEditor from "../../../../../components/editor/TimelineEditor";
import { useToast } from "../../../../../components/ui/Toast";
import styles from "./page.module.scss";

export default function EditPage() {
  const params = useParams();
  const router = useRouter();
  const toast = useToast();

  const [project, setProject] = useState(null);
  const [blueprint, setBlueprint] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const loadProject = useCallback(async () => {
    try {
      const res = await fetch(`/api/projects/${params.id}`);
      const data = await res.json();
      if (data.success) {
        setProject(data.data);
        if (data.data.blueprint) {
          setBlueprint(data.data.blueprint);
        }
      }
    } catch (err) {
      console.error("Failed to load project:", err);
      toast.error("Failed to load project");
    } finally {
      setLoading(false);
    }
  }, [params.id, toast]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  useEffect(() => {
    async function loadEvents() {
      try {
        const res = await fetch(
          `/uploads/${params.id}/events.json`
        );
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

  async function handleGenerateBlueprint() {
    setGenerating(true);
    try {
      const res = await fetch("/api/ai-planner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: params.id,
          events,
          explanation: project?.explanation,
          resolution: project?.recording?.resolution,
          stylePreset: project?.stylePreset,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setBlueprint(data.data);
        toast.success("Motion blueprint generated!");
        await loadProject();
      } else {
        toast.error(data.error || "Failed to generate blueprint");
      }
    } catch (err) {
      console.error("Failed to generate blueprint:", err);
      toast.error("Failed to generate blueprint");
    } finally {
      setGenerating(false);
    }
  }

  async function handleScenesChange(newScenes) {
    const updatedBlueprint = { ...blueprint, scenes: newScenes };
    setBlueprint(updatedBlueprint);

    try {
      await fetch(`/api/projects/${params.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          blueprint: updatedBlueprint,
          status: "editing",
        }),
      });
    } catch (err) {
      console.error("Failed to save blueprint:", err);
    }
  }

  function handleContinueToExport() {
    router.push(`/project/${params.id}/export`);
  }

  if (loading) {
    return (
      <>
        <TopBar title="Edit" subtitle="Preview and refine your demo" />
        <div className={styles.loading}>
          <div className={styles.spinner} />
          <p>Loading project...</p>
        </div>
      </>
    );
  }

  const videoSrc = project?.recording?.videoPath
    ? project.recording.videoPath
    : `/uploads/${params.id}/recording.webm`;

  return (
    <>
      <TopBar
        title="Edit"
        subtitle="Preview and refine your motion demo"
        actions={
          <div className={styles.topActions}>
            <Button
              variant="secondary"
              icon={generating ? null : <RiRefreshLine />}
              onClick={handleGenerateBlueprint}
              loading={generating}
              disabled={generating}
            >
              {blueprint ? "Regenerate" : "Generate Blueprint"}
            </Button>
            {blueprint && (
              <Button
                icon={<RiArrowRightLine />}
                onClick={handleContinueToExport}
              >
                Continue to Export
              </Button>
            )}
          </div>
        }
      />

      <div className={styles.content}>
        {!blueprint && !generating && (
          <motion.div
            className={styles.empty}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <RiMagicLine className={styles.emptyIcon} />
            <h3>Generate your motion blueprint</h3>
            <p>
              Our AI will analyze your recording and explanation to create a
              professional motion demo plan.
            </p>
            <Button
              size="lg"
              icon={<RiMagicLine />}
              onClick={handleGenerateBlueprint}
              loading={generating}
            >
              Generate Blueprint
            </Button>
          </motion.div>
        )}

        {generating && !blueprint && (
          <motion.div
            className={styles.generating}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className={styles.spinner} />
            <h3>Generating motion blueprint...</h3>
            <p>AI is analyzing your recording, cursor data, and explanation.</p>
          </motion.div>
        )}

        {blueprint && (
          <motion.div
            className={styles.editor}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className={styles.previewColumn}>
              <RemotionPreview
                blueprint={blueprint}
                events={events}
                videoSrc={videoSrc}
                preset={project?.stylePreset || "clean-saas"}
              />
            </div>

            <div className={styles.sidePanel}>
              <TimelineEditor
                scenes={blueprint.scenes || []}
                onChange={handleScenesChange}
              />
            </div>
          </motion.div>
        )}
      </div>
    </>
  );
}
