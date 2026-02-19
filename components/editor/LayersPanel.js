"use client";

import {
  RiVideoLine,
  RiPaintBrushLine,
  RiCropLine,
  RiBox3Line,
  RiCursorLine,
  RiZoomInLine,
  RiBlurOffLine,
  RiCheckboxBlankLine,
  RiSunLine,
  RiText,
  RiEyeLine,
  RiEyeOffLine,
  RiLockLine,
  RiLockUnlockLine,
  RiLayoutLine,
} from "react-icons/ri";
import { useEditor } from "./EditorContext";
import styles from "./LayersPanel.module.scss";

const LAYER_ICONS = {
  video: RiVideoLine,
  background: RiPaintBrushLine,
  frame: RiLayoutLine,
  tilt: RiBox3Line,
  crop: RiCropLine,
  cursor: RiCursorLine,
  zoom: RiZoomInLine,
  blur: RiBlurOffLine,
  highlight: RiCheckboxBlankLine,
  spotlight: RiSunLine,
  captions: RiText,
};

export default function LayersPanel() {
  const {
    layers,
    selectedLayer,
    selectLayer,
    toggleLayerVisibility,
    toggleLayerLock,
  } = useEditor();

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <span className={styles.title}>Layers</span>
      </div>

      <div className={styles.list}>
        {layers.map((layer) => {
          const Icon = LAYER_ICONS[layer.icon] || RiVideoLine;
          const isSelected = selectedLayer === layer.id;

          return (
            <div
              key={layer.id}
              className={`${styles.layer} ${isSelected ? styles.selected : ""} ${
                !layer.visible ? styles.hidden : ""
              }`}
              onClick={() => selectLayer(layer.id)}
            >
              <div className={styles.layerInfo}>
                <Icon className={styles.layerIcon} />
                <span className={styles.layerName}>{layer.label}</span>
              </div>

              <div className={styles.layerActions}>
                <button
                  className={styles.actionBtn}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleLayerVisibility(layer.id);
                  }}
                  title={layer.visible ? "Hide" : "Show"}
                >
                  {layer.visible ? <RiEyeLine /> : <RiEyeOffLine />}
                </button>
                <button
                  className={styles.actionBtn}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleLayerLock(layer.id);
                  }}
                  title={layer.locked ? "Unlock" : "Lock"}
                >
                  {layer.locked ? <RiLockLine /> : <RiLockUnlockLine />}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
