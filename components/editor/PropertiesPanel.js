"use client";

import { useEditor } from "./EditorContext";
import BackgroundProps from "./properties/BackgroundProps";
import FrameProps from "./properties/FrameProps";
import TiltProps from "./properties/TiltProps";
import CropProps from "./properties/CropProps";
import CursorProps from "./properties/CursorProps";
import ZoomProps from "./properties/ZoomProps";
import BlurProps from "./properties/BlurProps";
import HighlightProps from "./properties/HighlightProps";
import SpotlightProps from "./properties/SpotlightProps";
import CaptionProps from "./properties/CaptionProps";
import VideoProps from "./properties/VideoProps";
import styles from "./PropertiesPanel.module.scss";

const PANEL_MAP = {
  video: VideoProps,
  background: BackgroundProps,
  frame: FrameProps,
  tilt: TiltProps,
  crop: CropProps,
  cursor: CursorProps,
  zoom: ZoomProps,
  blur: BlurProps,
  highlight: HighlightProps,
  spotlight: SpotlightProps,
  captions: CaptionProps,
};

export default function PropertiesPanel() {
  const { selectedLayer } = useEditor();
  const PanelComponent = PANEL_MAP[selectedLayer] || null;

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <span className={styles.title}>Properties</span>
        <span className={styles.layerName}>{selectedLayer}</span>
      </div>
      <div className={styles.content}>
        {PanelComponent ? (
          <PanelComponent />
        ) : (
          <div className={styles.empty}>
            <p>Select a layer to edit its properties</p>
          </div>
        )}
      </div>
    </div>
  );
}
