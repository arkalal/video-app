"use client";

import { useMemo } from "react";
import { Player } from "@remotion/player";
import CleanSaaS from "../../remotion/compositions/CleanSaaS";
import PremiumBlur from "../../remotion/compositions/PremiumBlur";
import MinimalLaunch from "../../remotion/compositions/MinimalLaunch";
import ProductLaunch from "../../remotion/compositions/ProductLaunch";
import styles from "./RemotionPreview.module.scss";

const COMPOSITIONS = {
  "clean-saas": CleanSaaS,
  "premium-blur": PremiumBlur,
  "minimal-launch": MinimalLaunch,
  "product-launch": ProductLaunch,
};

export default function RemotionPreview({
  blueprint,
  events = [],
  videoSrc,
  preset = "clean-saas",
}) {
  const CompositionComponent = COMPOSITIONS[preset] || CleanSaaS;

  const metadata = blueprint?.metadata || {};
  const fps = metadata.fps || 30;
  const width = metadata.width || 1920;
  const height = metadata.height || 1080;
  const durationMs = metadata.duration || 30000;
  const durationInFrames = Math.max(Math.ceil((durationMs / 1000) * fps), 60);

  const inputProps = useMemo(
    () => ({
      blueprint,
      events,
      videoSrc,
      fps,
    }),
    [blueprint, events, videoSrc, fps],
  );

  return (
    <div className={styles.wrapper}>
      <div className={styles.playerContainer}>
        <Player
          component={CompositionComponent}
          inputProps={inputProps}
          durationInFrames={durationInFrames}
          fps={fps}
          compositionWidth={width}
          compositionHeight={height}
          style={{
            width: "100%",
            aspectRatio: `${width} / ${height}`,
            borderRadius: 12,
            overflow: "hidden",
          }}
          controls
          autoPlay={false}
          loop
        />
      </div>
    </div>
  );
}
