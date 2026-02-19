import { interpolate, useCurrentFrame } from "remotion";

export default function ClickRipple({
  events = [],
  fps = 30,
  color = "#ffffff",
  sceneStartFrame = 0,
  sceneStartMs = null,
  sceneEndMs = null,
  maxRipples = 3,
}) {
  const frame = useCurrentFrame();
  const currentTimeMs =
    sceneStartMs !== null
      ? sceneStartMs + (frame / fps) * 1000
      : ((frame + sceneStartFrame) / fps) * 1000;

  const clickEvents = events.filter((e) => e.type === "click");

  const rippleDurationMs = 600;
  const activeClicks = clickEvents.filter(
    (c) => currentTimeMs >= c.t && currentTimeMs <= c.t + rippleDurationMs,
  );

  if (activeClicks.length === 0) return null;

  const visibleClicks = activeClicks.slice(0, maxRipples);

  return (
    <>
      {visibleClicks.map((click, idx) => {
        const elapsed = currentTimeMs - click.t;
        const progress = Math.min(elapsed / rippleDurationMs, 1);

        const ring1Scale = interpolate(progress, [0, 1], [0, 3], {
          extrapolateRight: "clamp",
        });
        const ring1Opacity = interpolate(progress, [0, 0.3, 1], [0.9, 0.5, 0], {
          extrapolateRight: "clamp",
        });

        const ring2Scale = interpolate(progress, [0.1, 1], [0, 2.2], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const ring2Opacity = interpolate(
          progress,
          [0.1, 0.4, 1],
          [0.7, 0.3, 0],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          },
        );

        const dotScale = interpolate(
          progress,
          [0, 0.15, 0.5, 1],
          [1.5, 2, 1.2, 0],
          {
            extrapolateRight: "clamp",
          },
        );
        const dotOpacity = interpolate(
          progress,
          [0, 0.2, 0.6, 1],
          [1, 0.8, 0.4, 0],
          {
            extrapolateRight: "clamp",
          },
        );

        const baseSize = 20;

        return (
          <div
            key={`ripple-${idx}-${click.t}`}
            style={{
              position: "absolute",
              left: click.x,
              top: click.y,
              pointerEvents: "none",
              zIndex: 999,
            }}
          >
            <div
              style={{
                position: "absolute",
                width: baseSize,
                height: baseSize,
                borderRadius: "50%",
                border: `2px solid ${color}`,
                transform: `translate(-50%, -50%) scale(${ring1Scale})`,
                opacity: ring1Opacity,
              }}
            />

            <div
              style={{
                position: "absolute",
                width: baseSize,
                height: baseSize,
                borderRadius: "50%",
                border: `1.5px solid ${color}`,
                transform: `translate(-50%, -50%) scale(${ring2Scale})`,
                opacity: ring2Opacity,
              }}
            />

            <div
              style={{
                position: "absolute",
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: color,
                transform: `translate(-50%, -50%) scale(${dotScale})`,
                opacity: dotOpacity,
                boxShadow: `0 0 ${12 * dotScale}px ${color}88`,
              }}
            />
          </div>
        );
      })}
    </>
  );
}
