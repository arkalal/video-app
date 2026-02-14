"use client";

import SceneCard from "./SceneCard";
import styles from "./TimelineEditor.module.scss";

export default function TimelineEditor({ scenes = [], onChange }) {
  function handleSceneChange(index, updatedScene) {
    const newScenes = [...scenes];
    newScenes[index] = updatedScene;
    onChange(newScenes);
  }

  return (
    <div className={styles.timeline}>
      <h3 className={styles.title}>Scenes</h3>
      <div className={styles.scenes}>
        {scenes.map((scene, index) => (
          <SceneCard
            key={scene.id || index}
            scene={scene}
            index={index}
            onChange={handleSceneChange}
          />
        ))}
      </div>
      {scenes.length === 0 && (
        <div className={styles.empty}>
          <p>No scenes yet. Generate a blueprint to get started.</p>
        </div>
      )}
    </div>
  );
}
