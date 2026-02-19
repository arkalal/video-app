import { interpolate, useCurrentFrame, Easing } from "remotion";

export default function BlurRegion({
  regions = [],
  fps = 30,
  width = 1920,
  height = 1080,
  blurAmount = 12,
  dimOpacity = 0.4,
}) {
  const frame = useCurrentFrame();
  const currentTimeMs = (frame / fps) * 1000;

  const activeRegion = regions.find(
    (r) => currentTimeMs >= r.from && currentTimeMs <= r.to
  );

  if (!activeRegion) return null;

  const regionDuration = activeRegion.to - activeRegion.from;
  const elapsed = currentTimeMs - activeRegion.from;
  const fadeInMs = Math.min(300, regionDuration * 0.15);
  const fadeOutStart = regionDuration - fadeInMs;

  const opacity = interpolate(
    elapsed,
    [0, fadeInMs, fadeOutStart, regionDuration],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const rx = activeRegion.x || 0;
  const ry = activeRegion.y || 0;
  const rw = activeRegion.width || width * 0.4;
  const rh = activeRegion.height || height * 0.3;
  const rRadius = activeRegion.borderRadius || 12;

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width,
        height,
        pointerEvents: "none",
        zIndex: 850,
        opacity,
      }}
    >
      <svg width={width} height={height} style={{ position: "absolute", top: 0, left: 0 }}>
        <defs>
          <mask id="blurRegionMask">
            <rect width={width} height={height} fill="white" />
            <rect
              x={rx}
              y={ry}
              width={rw}
              height={rh}
              rx={rRadius}
              ry={rRadius}
              fill="black"
            />
          </mask>
        </defs>
        <rect
          width={width}
          height={height}
          fill={`rgba(0,0,0,${dimOpacity})`}
          mask="url(#blurRegionMask)"
        />
      </svg>

      <div
        style={{
          position: "absolute",
          left: rx - 3,
          top: ry - 3,
          width: rw + 6,
          height: rh + 6,
          borderRadius: rRadius + 2,
          border: "2px solid rgba(255,255,255,0.15)",
          boxShadow: "0 0 20px rgba(255,255,255,0.05)",
          pointerEvents: "none",
        }}
      />
    </div>
  );
}
