"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  RiAddLine,
  RiVideoLine,
  RiTimeLine,
  RiDeleteBinLine,
} from "react-icons/ri";
import Sidebar from "../../../components/layout/Sidebar";
import TopBar from "../../../components/layout/TopBar";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import Modal from "../../../components/ui/Modal";
import Input from "../../../components/ui/Input";
import RadioGroup from "../../../components/ui/RadioGroup";
import { useToast } from "../../../components/ui/Toast";
import styles from "./page.module.scss";

const FORMAT_OPTIONS = [
  { value: "16:9", label: "16:9", description: "Website demo" },
  { value: "9:16", label: "9:16", description: "App demo" },
];

const STYLE_OPTIONS = [
  {
    value: "clean-saas",
    label: "Clean SaaS",
    description: "Minimal & professional",
  },
  {
    value: "premium-blur",
    label: "Premium Blur",
    description: "Frosted glass effect",
  },
  {
    value: "minimal-launch",
    label: "Minimal Launch",
    description: "Bold & simple",
  },
];

const STATUS_COLORS = {
  created: "#3b82f6",
  recording: "#3b82f6",
  recorded: "#eab308",
  explaining: "#eab308",
  explained: "#eab308",
  planning: "#a78bfa",
  planned: "#a78bfa",
  editing: "#a78bfa",
  rendering: "#eab308",
  rendered: "#22c55e",
  exported: "#22c55e",
};

export default function DashboardPage() {
  const router = useRouter();
  const toast = useToast();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newProject, setNewProject] = useState({
    name: "",
    format: "16:9",
    stylePreset: "clean-saas",
  });

  useEffect(() => {
    async function loadProjects() {
      try {
        const res = await fetch("/api/projects");
        const data = await res.json();
        if (data.success) {
          setProjects(data.data);
        }
      } catch (err) {
        console.error("Failed to fetch projects:", err);
        toast.error("Failed to load projects");
      } finally {
        setLoading(false);
      }
    }
    loadProjects();
  }, [toast]);

  async function handleCreateProject() {
    if (!newProject.name.trim()) {
      toast.error("Please enter a project name");
      return;
    }

    setCreating(true);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newProject),
      });
      const data = await res.json();

      if (data.success) {
        toast.success("Project created!");
        setShowModal(false);
        setNewProject({ name: "", format: "16:9", stylePreset: "clean-saas" });
        router.push(`/project/${data.data._id}/record`);
      } else {
        toast.error(data.error || "Failed to create project");
      }
    } catch (err) {
      console.error("Failed to create project:", err);
      toast.error("Failed to create project");
    } finally {
      setCreating(false);
    }
  }

  async function handleDeleteProject(e, projectId) {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this project?")) return;

    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        setProjects((prev) => prev.filter((p) => p._id !== projectId));
        toast.success("Project deleted");
      }
    } catch (err) {
      console.error("Failed to delete project:", err);
      toast.error("Failed to delete project");
    }
  }

  function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  function getNextStep(status) {
    const steps = {
      created: "record",
      recorded: "explain",
      explained: "edit",
      planned: "edit",
      editing: "edit",
      rendered: "export",
      exported: "export",
    };
    return steps[status] || "record";
  }

  return (
    <div className={styles.layout}>
      <Sidebar />
      <main className={styles.main}>
        <TopBar
          title="Dashboard"
          subtitle="Manage your demo projects"
          actions={
            <Button icon={<RiAddLine />} onClick={() => setShowModal(true)}>
              New Demo
            </Button>
          }
        />

        <div className={styles.content}>
          {loading ? (
            <div className={styles.loading}>
              <div className={styles.loadingGrid}>
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className={styles.skeleton} />
                ))}
              </div>
            </div>
          ) : projects.length === 0 ? (
            <motion.div
              className={styles.empty}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <RiVideoLine className={styles.emptyIcon} />
              <h3>No projects yet</h3>
              <p>Create your first demo to get started</p>
              <Button icon={<RiAddLine />} onClick={() => setShowModal(true)}>
                Create First Demo
              </Button>
            </motion.div>
          ) : (
            <div className={styles.grid}>
              <AnimatePresence>
                {projects.map((project, index) => (
                  <motion.div
                    key={project._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                  >
                    <Card
                      hoverable
                      onClick={() =>
                        router.push(
                          `/project/${project._id}/${getNextStep(project.status)}`,
                        )
                      }
                      className={styles.projectCard}
                    >
                      <div className={styles.cardHeader}>
                        <div
                          className={styles.statusDot}
                          style={{
                            background: STATUS_COLORS[project.status] || "#666",
                          }}
                        />
                        <span className={styles.statusLabel}>
                          {project.status}
                        </span>
                        <button
                          className={styles.deleteBtn}
                          onClick={(e) => handleDeleteProject(e, project._id)}
                        >
                          <RiDeleteBinLine />
                        </button>
                      </div>

                      <h3 className={styles.cardTitle}>{project.name}</h3>

                      <div className={styles.cardMeta}>
                        <span className={styles.metaItem}>
                          <RiVideoLine />
                          {project.format}
                        </span>
                        <span className={styles.metaItem}>
                          <RiTimeLine />
                          {formatDate(project.createdAt)}
                        </span>
                      </div>

                      <div className={styles.cardPreset}>
                        {project.stylePreset?.replace("-", " ")}
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        <Modal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          title="Create New Demo"
          size="md"
        >
          <div className={styles.modalForm}>
            <Input
              label="Project Name"
              placeholder="e.g. Product Launch Demo"
              value={newProject.name}
              onChange={(e) =>
                setNewProject((prev) => ({ ...prev, name: e.target.value }))
              }
              autoFocus
            />

            <RadioGroup
              label="Format"
              name="format"
              options={FORMAT_OPTIONS}
              value={newProject.format}
              onChange={(val) =>
                setNewProject((prev) => ({ ...prev, format: val }))
              }
            />

            <RadioGroup
              label="Style Preset"
              name="stylePreset"
              options={STYLE_OPTIONS}
              value={newProject.stylePreset}
              onChange={(val) =>
                setNewProject((prev) => ({ ...prev, stylePreset: val }))
              }
            />

            <div className={styles.modalActions}>
              <Button variant="secondary" onClick={() => setShowModal(false)}>
                Cancel
              </Button>
              <Button loading={creating} onClick={handleCreateProject}>
                Create Project
              </Button>
            </div>
          </div>
        </Modal>
      </main>
    </div>
  );
}
