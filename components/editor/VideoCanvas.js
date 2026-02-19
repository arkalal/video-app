"use client";

import { useMemo, useCallback, useEffect } from "react";
import { Player } from "@remotion/player";
import ProductLaunch from "../../remotion/compositions/ProductLaunch";
import { useEditor } from "./EditorContext";
import styles from "./VideoCanvas.module.scss";

export default function VideoCanvas() {
  const {
    blueprint,
    events,
    videoSrc,
    playerRef,
    setCurrentFrame,
    setPlaying,
  } = useEditor();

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

  const handleFrameChange = useCallback(
    (e) => {
      setCurrentFrame(e.detail.frame);
    },
    [setCurrentFrame],
  );

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;

    player.addEventListener("frameupdate", handleFrameChange);
    player.addEventListener("play", () => setPlaying(true));
    player.addEventListener("pause", () => setPlaying(false));
    player.addEventListener("ended", () => setPlaying(false));

    return () => {
      player.removeEventListener("frameupdate", handleFrameChange);
      player.removeEventListener("play", () => setPlaying(true));
      player.removeEventListener("pause", () => setPlaying(false));
      player.removeEventListener("ended", () => setPlaying(false));
    };
  }, [playerRef, handleFrameChange, setPlaying]);

  return (
    <div className={styles.canvas}>
      <div className={styles.playerWrap}>
        <Player
          ref={playerRef}
          component={ProductLaunch}
          inputProps={inputProps}
          durationInFrames={durationInFrames}
          fps={fps}
          compositionWidth={width}
          compositionHeight={height}
          style={{
            width: "100%",
            aspectRatio: `${width} / ${height}`,
            borderRadius: 8,
            overflow: "hidden",
          }}
          controls={false}
          autoPlay={false}
          loop
          clickToPlay={false}
        />
      </div>
    </div>
  );
}
