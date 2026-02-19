"use client";

import LayersPanel from "./LayersPanel";
import PropertiesPanel from "./PropertiesPanel";
import TimelinePanel from "./TimelinePanel";
import VideoCanvas from "./VideoCanvas";
import EditorToolbar from "./EditorToolbar";
import styles from "./EditorLayout.module.scss";

export default function EditorLayout() {
  return (
    <div className={styles.editor}>
      <EditorToolbar />
      <div className={styles.workspace}>
        <LayersPanel />
        <div className={styles.center}>
          <VideoCanvas />
        </div>
        <PropertiesPanel />
      </div>
      <TimelinePanel />
    </div>
  );
}
