"use client";

import { useState, useEffect } from "react";
import { useParams, usePathname } from "next/navigation";
import Sidebar from "../../../../components/layout/Sidebar";
import styles from "./layout.module.scss";

export default function ProjectLayout({ children }) {
  const params = useParams();
  const pathname = usePathname();
  const [project, setProject] = useState(null);

  const isEditorPage = pathname?.endsWith("/edit");

  useEffect(() => {
    async function loadProject() {
      try {
        const res = await fetch(`/api/projects/${params.id}`);
        const data = await res.json();
        if (data.success) {
          setProject(data.data);
        }
      } catch (err) {
        console.error("Failed to load project:", err);
      }
    }
    if (params.id) {
      loadProject();
    }
  }, [params.id]);

  if (isEditorPage) {
    return <>{children}</>;
  }

  return (
    <div className={styles.layout}>
      <Sidebar projectId={params.id} projectName={project?.name} />
      <main className={styles.main}>{children}</main>
    </div>
  );
}
