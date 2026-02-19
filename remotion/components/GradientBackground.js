import { interpolate, useCurrentFrame, Easing } from "remotion";

export default function GradientBackground({
  children,
  colors = ["#667eea", "#764ba2"],
  direction = "135deg",
  animate = true,
  noise = false,
  noiseOpacity = 0.04,
  width = 1920,
  height = 1080,
}) {
  const frame = useCurrentFrame();

  let gradientAngle = direction;
  if (animate && typeof direction === "string" && direction.endsWith("deg")) {
    const baseAngle = parseFloat(direction);
    const animatedAngle = baseAngle + interpolate(
      frame,
      [0, 300],
      [0, 15],
      { extrapolateRight: "clamp", easing: Easing.bezier(0.25, 0.1, 0.25, 1) }
    );
    gradientAngle = `${animatedAngle}deg`;
  }

  const colorStops = colors.map((c, i) => {
    const pos = (i / (colors.length - 1)) * 100;
    return `${c} ${pos}%`;
  }).join(", ");

  const gradient = `linear-gradient(${gradientAngle}, ${colorStops})`;

  return (
    <div
      style={{
        width,
        height,
        position: "relative",
        background: gradient,
        overflow: "hidden",
      }}
    >
      {noise && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            opacity: noiseOpacity,
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
            backgroundSize: "256px 256px",
            pointerEvents: "none",
            zIndex: 1,
          }}
        />
      )}
      <div style={{ position: "relative", width: "100%", height: "100%", zIndex: 2 }}>
        {children}
      </div>
    </div>
  );
}
