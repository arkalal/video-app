import { interpolate, useCurrentFrame, Easing } from "remotion";

export default function DeviceFrame({
  children,
  type = "browser",
  width = 1920,
  height = 1080,
  cornerRadius = 12,
  shadow = "strong",
  animate = true,
}) {
  const frame = useCurrentFrame();

  const shadowMap = {
    none: "none",
    soft: "0 8px 40px rgba(0,0,0,0.25), 0 2px 8px rgba(0,0,0,0.15)",
    strong: "0 20px 80px rgba(0,0,0,0.4), 0 8px 24px rgba(0,0,0,0.25)",
    glow: "0 20px 80px rgba(0,0,0,0.4), 0 0 40px rgba(255,255,255,0.05)",
  };

  const entryScale = animate
    ? interpolate(frame, [0, 30], [0.92, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      })
    : 1;

  const entryOpacity = animate
    ? interpolate(frame, [0, 20], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;

  if (type === "browser") {
    return (
      <div
        style={{
          width,
          height,
          transform: `scale(${entryScale})`,
          opacity: entryOpacity,
          display: "flex",
          flexDirection: "column",
          borderRadius: cornerRadius,
          overflow: "hidden",
          boxShadow: shadowMap[shadow] || shadowMap.strong,
          background: "#1a1a1a",
        }}
      >
        <div
          style={{
            height: 36,
            background: "linear-gradient(180deg, #2a2a2a 0%, #222 100%)",
            display: "flex",
            alignItems: "center",
            padding: "0 12px",
            gap: 8,
            flexShrink: 0,
          }}
        >
          <div style={{ display: "flex", gap: 6 }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#ff5f57" }} />
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#febc2e" }} />
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#28c840" }} />
          </div>
          <div
            style={{
              flex: 1,
              height: 22,
              background: "rgba(255,255,255,0.06)",
              borderRadius: 6,
              marginLeft: 8,
              marginRight: 8,
            }}
          />
        </div>
        <div style={{ flex: 1, overflow: "hidden", position: "relative" }}>
          {children}
        </div>
      </div>
    );
  }

  if (type === "macbook") {
    return (
      <div
        style={{
          width,
          transform: `scale(${entryScale})`,
          opacity: entryOpacity,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: width * 0.92,
            height: height * 0.88,
            borderRadius: "12px 12px 0 0",
            overflow: "hidden",
            boxShadow: shadowMap[shadow] || shadowMap.strong,
            background: "#1a1a1a",
            border: "2px solid #333",
            position: "relative",
          }}
        >
          {children}
        </div>
        <div
          style={{
            width: width * 0.96,
            height: 12,
            background: "linear-gradient(180deg, #444 0%, #2a2a2a 100%)",
            borderRadius: "0 0 4px 4px",
          }}
        />
        <div
          style={{
            width: width * 1.05,
            height: 6,
            background: "linear-gradient(180deg, #333 0%, #222 100%)",
            borderRadius: "0 0 8px 8px",
          }}
        />
      </div>
    );
  }

  return (
    <div
      style={{
        width,
        height,
        transform: `scale(${entryScale})`,
        opacity: entryOpacity,
        borderRadius: cornerRadius,
        overflow: "hidden",
        boxShadow: shadowMap[shadow] || shadowMap.strong,
        position: "relative",
      }}
    >
      {children}
    </div>
  );
}
