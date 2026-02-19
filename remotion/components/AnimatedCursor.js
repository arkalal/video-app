import { interpolate, useCurrentFrame, Easing } from "remotion";
import ClickRipple from "./ClickRipple";

export default function AnimatedCursor({
  events = [],
  style = "dot",
  color = "#ffffff",
  size = null,
  scale = 1,
  durationInFrames,
  fps = 30,
  sceneStartFrame = 0,
  sceneStartMs = null,
  sceneEndMs = null,
  showRipple = true,
  showTrail = false,
  rippleColor,
}) {
  const frame = useCurrentFrame();

  const currentTimeMs =
    sceneStartMs !== null
      ? sceneStartMs + (frame / fps) * 1000
      : ((frame + sceneStartFrame) / fps) * 1000;

  const moveEvents = events.filter((e) => e.type === "move");
  const clickEvents = events.filter((e) => e.type === "click");

  if (moveEvents.length === 0) return null;

  let prevEvent = moveEvents[0];
  let nextEvent = moveEvents[0];

  for (let i = 0; i < moveEvents.length - 1; i++) {
    if (
      moveEvents[i].t <= currentTimeMs &&
      moveEvents[i + 1].t >= currentTimeMs
    ) {
      prevEvent = moveEvents[i];
      nextEvent = moveEvents[i + 1];
      break;
    }
    if (i === moveEvents.length - 2) {
      prevEvent = moveEvents[moveEvents.length - 1];
      nextEvent = moveEvents[moveEvents.length - 1];
    }
  }

  const rawProgress =
    prevEvent.t === nextEvent.t
      ? 1
      : (currentTimeMs - prevEvent.t) / (nextEvent.t - prevEvent.t);

  const smoothProgress = interpolate(
    Math.max(0, Math.min(1, rawProgress)),
    [0, 1],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
    },
  );

  const x = prevEvent.x + (nextEvent.x - prevEvent.x) * smoothProgress;
  const y = prevEvent.y + (nextEvent.y - prevEvent.y) * smoothProgress;

  const nearClick = clickEvents.find(
    (c) => Math.abs(c.t - currentTimeMs) < 300,
  );
  const isNearClick = !!nearClick;

  const clickScale = isNearClick
    ? interpolate(
        Math.abs(currentTimeMs - (nearClick?.t || 0)),
        [0, 80, 180, 300],
        [2, 1.5, 1.1, 1],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      )
    : 1;

  const defaultSize = style === "ring" ? 24 : style === "arrow" ? 20 : 12;
  const cursorSize = size !== null ? size : defaultSize;
  const finalSize = cursorSize * scale * clickScale;

  const trailPositions = [];
  if (showTrail) {
    for (let t = 1; t <= 4; t++) {
      const trailTimeMs = currentTimeMs - t * 30;
      let tPrev = moveEvents[0];
      let tNext = moveEvents[0];
      for (let i = 0; i < moveEvents.length - 1; i++) {
        if (
          moveEvents[i].t <= trailTimeMs &&
          moveEvents[i + 1].t >= trailTimeMs
        ) {
          tPrev = moveEvents[i];
          tNext = moveEvents[i + 1];
          break;
        }
      }
      const tProgress =
        tPrev.t === tNext.t ? 1 : (trailTimeMs - tPrev.t) / (tNext.t - tPrev.t);
      const sp = Math.max(0, Math.min(1, tProgress));
      trailPositions.push({
        x: tPrev.x + (tNext.x - tPrev.x) * sp,
        y: tPrev.y + (tNext.y - tPrev.y) * sp,
        opacity: 0.3 - t * 0.06,
        size: finalSize * (1 - t * 0.12),
      });
    }
  }

  return (
    <>
      {showTrail &&
        trailPositions.map((tp, idx) => (
          <div
            key={`trail-${idx}`}
            style={{
              position: "absolute",
              left: tp.x - tp.size / 2,
              top: tp.y - tp.size / 2,
              width: tp.size,
              height: tp.size,
              borderRadius: "50%",
              background: `${color}${Math.round(tp.opacity * 255)
                .toString(16)
                .padStart(2, "0")}`,
              pointerEvents: "none",
              zIndex: 998,
            }}
          />
        ))}

      {showRipple && (
        <ClickRipple
          events={events}
          fps={fps}
          color={rippleColor || color}
          sceneStartFrame={sceneStartFrame}
          sceneStartMs={sceneStartMs}
          sceneEndMs={sceneEndMs}
        />
      )}

      <div
        style={{
          position: "absolute",
          left: x - finalSize / 2,
          top: y - finalSize / 2,
          width: finalSize,
          height: finalSize,
          borderRadius: style === "arrow" ? "2px" : "50%",
          background:
            style === "ring"
              ? "transparent"
              : isNearClick
                ? color
                : `${color}dd`,
          border: style === "ring" ? `2.5px solid ${color}` : "none",
          boxShadow: isNearClick
            ? `0 0 ${24 * clickScale}px ${color}88, 0 0 ${48 * clickScale}px ${color}33`
            : `0 0 12px ${color}44, 0 0 4px ${color}66`,
          transition: "box-shadow 0.1s ease",
          pointerEvents: "none",
          zIndex: 1000,
        }}
      />
    </>
  );
}
