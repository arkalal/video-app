export default function BackgroundBlur({
  enabled = true,
  color = "#000000",
  children,
  width = 1920,
  height = 1080,
  gradient = null,
  noise = false,
  noiseOpacity = 0.04,
}) {
  if (!enabled) {
    return (
      <div style={{ width, height, position: "relative" }}>{children}</div>
    );
  }

  let background;
  if (gradient && gradient.colors && gradient.colors.length >= 2) {
    const dir = gradient.direction || "135deg";
    const colorStops = gradient.colors
      .map((c, i) => {
        const pos = (i / (gradient.colors.length - 1)) * 100;
        return `${c} ${pos}%`;
      })
      .join(", ");
    background = `linear-gradient(${dir}, ${colorStops})`;
  } else {
    background = `linear-gradient(135deg, ${color} 0%, #0a0a0a 50%, ${color} 100%)`;
  }

  return (
    <div
      style={{
        width,
        height,
        position: "relative",
        background,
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
            zIndex: 0,
          }}
        />
      )}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          zIndex: 1,
        }}
      >
        {children}
      </div>
    </div>
  );
}
