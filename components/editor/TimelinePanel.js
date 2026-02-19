"use client";

import { useRef, useCallback, useEffect, useState } from "react";
import {
  RiPlayFill,
  RiPauseFill,
  RiStopFill,
  RiSkipBackFill,
  RiSkipForwardFill,
  RiSpeedLine,
} from "react-icons/ri";
import { useEditor } from "./EditorContext";
import styles from "./TimelinePanel.module.scss";

const TRACK_COLORS = {
  video: "#3b82f6",
  cursor: "#a78bfa",
  zoom: "#22c55e",
  autoZoom: "#10b981",
  blur: "#eab308",
  highlight: "#ef4444",
  captions: "#06b6d4",
  tilt: "#f472b6",
  crop: "#fb923c",
};

function formatTimecode(frame, fps) {
  const totalSec = frame / fps;
  const mins = Math.floor(totalSec / 60);
  const secs = Math.floor(totalSec % 60);
  const frames = Math.floor(frame % fps);
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}:${frames.toString().padStart(2, "0")}`;
}

export default function TimelinePanel() {
  const {
    blueprint,
    currentFrame,
    isPlaying,
    playerRef,
    setCurrentFrame,
    setPlaying,
    events,
  } = useEditor();

  const timelineRef = useRef(null);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isDragging, setIsDragging] = useState(false);

  const fps = blueprint?.metadata?.fps || 30;
  const durationMs = blueprint?.metadata?.duration || 30000;
  const totalFrames = Math.max(Math.ceil((durationMs / 1000) * fps), 60);

  const progress = totalFrames > 0 ? (currentFrame / totalFrames) * 100 : 0;

  const handlePlay = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    if (isPlaying) {
      player.pause();
    } else {
      player.play();
    }
  }, [playerRef, isPlaying]);

  const handleStop = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    player.pause();
    player.seekTo(0);
    setCurrentFrame(0);
  }, [playerRef, setCurrentFrame]);

  const handleSkipBack = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    const newFrame = Math.max(0, currentFrame - fps * 5);
    player.seekTo(newFrame);
    setCurrentFrame(newFrame);
  }, [playerRef, currentFrame, fps, setCurrentFrame]);

  const handleSkipForward = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    const newFrame = Math.min(totalFrames - 1, currentFrame + fps * 5);
    player.seekTo(newFrame);
    setCurrentFrame(newFrame);
  }, [playerRef, currentFrame, fps, totalFrames, setCurrentFrame]);

  const seekToPosition = useCallback(
    (clientX) => {
      const timeline = timelineRef.current;
      if (!timeline) return;
      const rect = timeline.getBoundingClientRect();
      const x = clientX - rect.left;
      const pct = Math.max(0, Math.min(1, x / rect.width));
      const frame = Math.round(pct * totalFrames);

      const player = playerRef.current;
      if (player) {
        player.seekTo(frame);
      }
      setCurrentFrame(frame);
    },
    [totalFrames, playerRef, setCurrentFrame],
  );

  const handleTimelineMouseDown = useCallback(
    (e) => {
      setIsDragging(true);
      seekToPosition(e.clientX);
    },
    [seekToPosition],
  );

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e) => {
      seekToPosition(e.clientX);
    };
    const handleMouseUp = () => {
      setIsDragging(false);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, seekToPosition]);

  const zoomKeyframes = blueprint?.zoomKeyframes || [];
  const blurRegions = blueprint?.blurRegions || [];
  const highlights = blueprint?.highlights || [];
  const captions = blueprint?.captions || [];
  const autoZoomClicks = blueprint?.autoZoomClicks ?? false;
  const tiltEnabled = blueprint?.tilt?.enabled ?? false;
  const cropConfig = blueprint?.crop || {};
  const hasCrop =
    cropConfig.top > 0 ||
    cropConfig.bottom > 0 ||
    cropConfig.left > 0 ||
    cropConfig.right > 0;

  const hasClickEvents = events?.some?.((e) => e.type === "click");
  const hasMoveEvents = events?.some?.((e) => e.type === "move");

  function msToPercent(ms) {
    return durationMs > 0 ? (ms / durationMs) * 100 : 0;
  }

  function renderRulerMarks() {
    const marks = [];
    const totalSec = durationMs / 1000;
    const interval = totalSec <= 10 ? 1 : totalSec <= 60 ? 5 : 10;
    for (let s = 0; s <= totalSec; s += interval) {
      const pct = (s / totalSec) * 100;
      marks.push(
        <div key={s} className={styles.rulerMark} style={{ left: `${pct}%` }}>
          <span className={styles.rulerLabel}>
            {Math.floor(s / 60)}:{(s % 60).toString().padStart(2, "0")}
          </span>
        </div>,
      );
    }
    return marks;
  }

  return (
    <div className={styles.timeline}>
      <div className={styles.controls}>
        <div className={styles.playbackBtns}>
          <button
            className={styles.controlBtn}
            onClick={handleSkipBack}
            title="Back 5s"
          >
            <RiSkipBackFill />
          </button>
          <button
            className={`${styles.controlBtn} ${styles.playBtn}`}
            onClick={handlePlay}
          >
            {isPlaying ? <RiPauseFill /> : <RiPlayFill />}
          </button>
          <button
            className={styles.controlBtn}
            onClick={handleStop}
            title="Stop"
          >
            <RiStopFill />
          </button>
          <button
            className={styles.controlBtn}
            onClick={handleSkipForward}
            title="Forward 5s"
          >
            <RiSkipForwardFill />
          </button>
        </div>

        <div className={styles.timecode}>
          <span className={styles.timecodeValue}>
            {formatTimecode(currentFrame, fps)}
          </span>
          <span className={styles.timecodeSep}>/</span>
          <span className={styles.timecodeDuration}>
            {formatTimecode(totalFrames, fps)}
          </span>
        </div>

        <div className={styles.speedControl}>
          <RiSpeedLine />
          <select
            className={styles.speedSelect}
            value={playbackRate}
            onChange={(e) => setPlaybackRate(parseFloat(e.target.value))}
          >
            <option value="0.25">0.25x</option>
            <option value="0.5">0.5x</option>
            <option value="1">1x</option>
            <option value="1.5">1.5x</option>
            <option value="2">2x</option>
          </select>
        </div>
      </div>

      <div className={styles.tracks}>
        <div className={styles.ruler}>{renderRulerMarks()}</div>

        <div
          className={styles.trackArea}
          ref={timelineRef}
          onMouseDown={handleTimelineMouseDown}
        >
          {/* Playhead */}
          <div className={styles.playhead} style={{ left: `${progress}%` }}>
            <div className={styles.playheadLine} />
          </div>

          {/* Video Track */}
          <div className={styles.track}>
            <div className={styles.trackLabel}>Video</div>
            <div className={styles.trackContent}>
              <div
                className={styles.trackBlock}
                style={{
                  left: "0%",
                  width: "100%",
                  background: TRACK_COLORS.video,
                }}
              />
            </div>
          </div>

          {/* Cursor Track */}
          {hasMoveEvents && (
            <div className={styles.track}>
              <div className={styles.trackLabel}>Cursor</div>
              <div className={styles.trackContent}>
                <div
                  className={styles.trackBlock}
                  style={{
                    left: "0%",
                    width: "100%",
                    background: TRACK_COLORS.cursor,
                    opacity: 0.6,
                  }}
                />
              </div>
            </div>
          )}

          {/* 3D Tilt Track */}
          {tiltEnabled && (
            <div className={styles.track}>
              <div className={styles.trackLabel}>3D Tilt</div>
              <div className={styles.trackContent}>
                <div
                  className={styles.trackBlock}
                  style={{
                    left: "0%",
                    width: "100%",
                    background: TRACK_COLORS.tilt,
                    opacity: 0.7,
                  }}
                />
              </div>
            </div>
          )}

          {/* Crop Track */}
          {hasCrop && (
            <div className={styles.track}>
              <div className={styles.trackLabel}>Crop</div>
              <div className={styles.trackContent}>
                <div
                  className={styles.trackBlock}
                  style={{
                    left: "0%",
                    width: "100%",
                    background: TRACK_COLORS.crop,
                    opacity: 0.7,
                  }}
                />
              </div>
            </div>
          )}

          {/* Auto-Zoom on Click Track */}
          {autoZoomClicks && hasClickEvents && (
            <div className={styles.track}>
              <div className={styles.trackLabel}>Auto-Zoom</div>
              <div className={styles.trackContent}>
                <div
                  className={styles.trackBlock}
                  style={{
                    left: "0%",
                    width: "100%",
                    background: TRACK_COLORS.autoZoom,
                    opacity: 0.5,
                  }}
                />
              </div>
            </div>
          )}

          {/* Zoom Tracks */}
          {zoomKeyframes.length > 0 && (
            <div className={styles.track}>
              <div className={styles.trackLabel}>Zoom</div>
              <div className={styles.trackContent}>
                {zoomKeyframes.map((z) => (
                  <div
                    key={z.id}
                    className={styles.trackBlock}
                    style={{
                      left: `${msToPercent(z.from)}%`,
                      width: `${msToPercent(z.to - z.from)}%`,
                      background: TRACK_COLORS.zoom,
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Blur Tracks */}
          {blurRegions.length > 0 && (
            <div className={styles.track}>
              <div className={styles.trackLabel}>Blur</div>
              <div className={styles.trackContent}>
                {blurRegions.map((r) => (
                  <div
                    key={r.id}
                    className={styles.trackBlock}
                    style={{
                      left: `${msToPercent(r.from)}%`,
                      width: `${msToPercent(r.to - r.from)}%`,
                      background: TRACK_COLORS.blur,
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Highlight Tracks */}
          {highlights.length > 0 && (
            <div className={styles.track}>
              <div className={styles.trackLabel}>Highlight</div>
              <div className={styles.trackContent}>
                {highlights.map((h) => (
                  <div
                    key={h.id}
                    className={styles.trackBlock}
                    style={{
                      left: `${msToPercent(h.from)}%`,
                      width: `${msToPercent(h.to - h.from)}%`,
                      background: TRACK_COLORS.highlight,
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Caption Tracks */}
          {captions.length > 0 && (
            <div className={styles.track}>
              <div className={styles.trackLabel}>Captions</div>
              <div className={styles.trackContent}>
                {captions.map((c) => (
                  <div
                    key={c.id}
                    className={`${styles.trackBlock} ${styles.captionBlock}`}
                    style={{
                      left: `${msToPercent(c.from)}%`,
                      width: `${msToPercent(c.to - c.from)}%`,
                      background: TRACK_COLORS.captions,
                    }}
                  >
                    <span className={styles.blockLabel}>{c.text}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
