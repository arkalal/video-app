import { interpolate, useCurrentFrame } from "remotion";

export default function AnimatedCursor({
  events = [],
  style = "dot",
  color = "#ffffff",
  scale = 1,
  durationInFrames,
  fps = 30,
}) {
  const frame = useCurrentFrame();
  const currentTimeMs = (frame / fps) * 1000;

  const moveEvents = events.filter((e) => e.type === "move");
  const clickEvents = events.filter((e) => e.type === "click");

  if (moveEvents.length === 0) return null;

  let prevEvent = moveEvents[0];
  let nextEvent = moveEvents[0];

  for (let i = 0; i < moveEvents.length - 1; i++) {
    if (moveEvents[i].t <= currentTimeMs && moveEvents[i + 1].t >= currentTimeMs) {
      prevEvent = moveEvents[i];
      nextEvent = moveEvents[i + 1];
      break;
    }
    if (i === moveEvents.length - 2) {
      prevEvent = moveEvents[moveEvents.length - 1];
      nextEvent = moveEvents[moveEvents.length - 1];
    }
  }

  const progress =
    prevEvent.t === nextEvent.t
      ? 1
      : (currentTimeMs - prevEvent.t) / (nextEvent.t - prevEvent.t);

  const smoothProgress = interpolate(progress, [0, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const x = prevEvent.x + (nextEvent.x - prevEvent.x) * smoothProgress;
  const y = prevEvent.y + (nextEvent.y - prevEvent.y) * smoothProgress;

  const isNearClick = clickEvents.some(
    (c) => Math.abs(c.t - currentTimeMs) < 200
  );

  const clickScale = isNearClick
    ? interpolate(
        Math.abs(
          currentTimeMs -
            (clickEvents.find((c) => Math.abs(c.t - currentTimeMs) < 200)?.t || 0)
        ),
        [0, 100, 200],
        [1.8, 1.4, 1],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      )
    : 1;

  const cursorSize = style === "ring" ? 24 : style === "arrow" ? 20 : 12;
  const finalSize = cursorSize * scale * clickScale;

  return (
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
              : `${color}cc`,
        border: style === "ring" ? `2px solid ${color}` : "none",
        boxShadow: isNearClick
          ? `0 0 ${20 * clickScale}px ${color}66`
          : `0 0 8px ${color}33`,
        transition: "width 80ms, height 80ms, box-shadow 80ms",
        pointerEvents: "none",
        zIndex: 1000,
      }}
    />
  );
}
