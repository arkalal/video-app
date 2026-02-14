export default function ScreenFrame({
  children,
  cornerRadius = 24,
  shadow = "soft",
  width = 1920,
  height = 1080,
  padding = 40,
}) {
  const shadowMap = {
    none: "none",
    soft: "0 8px 40px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(0, 0, 0, 0.2)",
    strong: "0 16px 60px rgba(0, 0, 0, 0.5), 0 4px 16px rgba(0, 0, 0, 0.3)",
  };

  const innerWidth = width - padding * 2;
  const innerHeight = height - padding * 2;

  return (
    <div
      style={{
        width,
        height,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          width: innerWidth,
          height: innerHeight,
          borderRadius: cornerRadius,
          overflow: "hidden",
          boxShadow: shadowMap[shadow] || shadowMap.soft,
          position: "relative",
        }}
      >
        {children}
      </div>
    </div>
  );
}
