"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Input from "../ui/Input";
import Button from "../ui/Button";
import ToneSelector from "./ToneSelector";
import ImportanceMarker from "./ImportanceMarker";
import { useToast } from "../ui/Toast";
import styles from "./ExplanationForm.module.scss";

export default function ExplanationForm({ projectId }) {
  const router = useRouter();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [duration, setDuration] = useState(0);
  const [form, setForm] = useState({
    about: "",
    firstFiveSeconds: "",
    importantParts: [],
    tone: "confident",
  });

  useEffect(() => {
    async function loadProject() {
      try {
        const res = await fetch(`/api/projects/${projectId}`);
        const data = await res.json();
        if (data.success && data.data) {
          if (data.data.explanation) {
            setForm({
              about: data.data.explanation.about || "",
              firstFiveSeconds: data.data.explanation.firstFiveSeconds || "",
              importantParts: data.data.explanation.importantParts || [],
              tone: data.data.explanation.tone || "confident",
            });
          }
          if (data.data.recording?.duration) {
            setDuration(data.data.recording.duration);
          }
        }
      } catch (err) {
        console.error("Failed to load project:", err);
      }
    }
    if (projectId) loadProject();
  }, [projectId]);

  async function handleSubmit(e) {
    e.preventDefault();

    if (!form.about.trim()) {
      toast.error("Please describe what this demo is about");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          explanation: form,
          status: "explained",
        }),
      });
      const data = await res.json();

      if (data.success) {
        toast.success("Explanation saved!");
        router.push(`/project/${projectId}/edit`);
      } else {
        toast.error(data.error || "Failed to save");
      }
    } catch (err) {
      console.error("Failed to save explanation:", err);
      toast.error("Failed to save explanation");
    } finally {
      setSaving(false);
    }
  }

  return (
    <motion.form
      className={styles.form}
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Tell us about this demo</h3>
        <p className={styles.sectionDesc}>
          Help us understand your recording so we can create the perfect motion demo.
        </p>
      </div>

      <div className={styles.fields}>
        <Input
          label="What is this demo about?"
          placeholder="e.g. Our new analytics dashboard that helps teams track KPIs in real-time"
          value={form.about}
          onChange={(e) => setForm((prev) => ({ ...prev, about: e.target.value }))}
        />

        <Input
          label="What should the viewer understand in the first 5 seconds?"
          placeholder="e.g. This is a powerful yet simple dashboard for data-driven teams"
          value={form.firstFiveSeconds}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, firstFiveSeconds: e.target.value }))
          }
        />

        <ToneSelector
          value={form.tone}
          onChange={(val) => setForm((prev) => ({ ...prev, tone: val }))}
        />

        <ImportanceMarker
          markers={form.importantParts}
          onChange={(markers) =>
            setForm((prev) => ({ ...prev, importantParts: markers }))
          }
          duration={duration}
        />
      </div>

      <div className={styles.actions}>
        <Button
          variant="secondary"
          type="button"
          onClick={() => router.push(`/project/${projectId}/record`)}
        >
          Back to Recording
        </Button>
        <Button type="submit" loading={saving}>
          Save & Continue
        </Button>
      </div>
    </motion.form>
  );
}
