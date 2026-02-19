"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import { EditorProvider } from "../../../../../components/editor/EditorContext";
import EditorLayout from "../../../../../components/editor/EditorLayout";
import styles from "./page.module.scss";

export default function EditPage() {
  const params = useParams();

  const [project, setProject] = useState(null);
  const [blueprint, setBlueprint] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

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
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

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

  if (loading) {
    return (
      <div className={styles.loadingWrap}>
        <div className={styles.spinner} />
        <p>Loading editor...</p>
      </div>
    );
  }

  const videoSrc = project?.recording?.videoPath
    ? project.recording.videoPath
    : `/uploads/${params.id}/recording.webm`;

  return (
    <EditorProvider
      blueprint={blueprint}
      events={events}
      videoSrc={videoSrc}
      projectId={params.id}
    >
      <EditorLayout />
    </EditorProvider>
  );
}
