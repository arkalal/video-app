import { interpolate, useCurrentFrame } from "remotion";

export default function CursorSpotlight({
  events = [],
  fps = 30,
  sceneStartFrame = 0,
  sceneStartMs = null,
  sceneEndMs = null,
  radius = 150,
  dimOpacity = 0.6,
  enabled = true,
  width = 1920,
  height = 1080,
}) {
  const frame = useCurrentFrame();

  if (!enabled) return null;

  const currentTimeMs =
    sceneStartMs !== null
      ? sceneStartMs + (frame / fps) * 1000
      : ((frame + sceneStartFrame) / fps) * 1000;

  const moveEvents = events.filter((e) => e.type === "move");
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

  const progress =
    prevEvent.t === nextEvent.t
      ? 1
      : (currentTimeMs - prevEvent.t) / (nextEvent.t - prevEvent.t);

  const smoothProgress = Math.max(0, Math.min(1, progress));
  const x = prevEvent.x + (nextEvent.x - prevEvent.x) * smoothProgress;
  const y = prevEvent.y + (nextEvent.y - prevEvent.y) * smoothProgress;

  const fadeIn = interpolate(frame, [0, 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width,
        height,
        pointerEvents: "none",
        zIndex: 900,
        opacity: fadeIn,
      }}
    >
      <svg
        width={width}
        height={height}
        style={{ position: "absolute", top: 0, left: 0 }}
      >
        <defs>
          <radialGradient id="spotlightGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="black" stopOpacity="0" />
            <stop offset="70%" stopColor="black" stopOpacity="0" />
            <stop offset="100%" stopColor="black" stopOpacity={dimOpacity} />
          </radialGradient>
          <mask id="spotlightMask">
            <rect width={width} height={height} fill="white" />
            <circle cx={x} cy={y} r={radius} fill="black" />
            <circle cx={x} cy={y} r={radius * 1.5} fill="url(#spotFade)" />
          </mask>
          <radialGradient id="spotFade" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="black" stopOpacity="1" />
            <stop offset="60%" stopColor="black" stopOpacity="0.5" />
            <stop offset="100%" stopColor="black" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect
          width={width}
          height={height}
          fill={`rgba(0,0,0,${dimOpacity})`}
          mask="url(#spotlightMask)"
        />
      </svg>
    </div>
  );
}
