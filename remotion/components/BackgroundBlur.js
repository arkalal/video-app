export default function BackgroundBlur({
  enabled = true,
  color = "#000000",
  children,
  width = 1920,
  height = 1080,
}) {
  if (!enabled) {
    return (
      <div style={{ width, height, position: "relative" }}>{children}</div>
    );
  }

  return (
    <div
      style={{
        width,
        height,
        position: "relative",
        background: `linear-gradient(135deg, ${color} 0%, #0a0a0a 50%, ${color} 100%)`,
      }}
    >
      {children}
    </div>
  );
}
