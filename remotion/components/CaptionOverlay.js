import { interpolate, useCurrentFrame, Easing } from "remotion";

export default function CaptionOverlay({
  scenes = [],
  font = "Geist",
  fps = 30,
  width = 1920,
}) {
  const frame = useCurrentFrame();

  let currentScene = null;
  for (const scene of scenes) {
    if (frame >= scene.from && frame <= scene.to && scene.caption) {
      currentScene = scene;
      break;
    }
  }

  if (!currentScene || !currentScene.caption) return null;

  const fadeInDuration = Math.min(15, (currentScene.to - currentScene.from) * 0.15);
  const fadeOutStart = currentScene.to - fadeInDuration;

  const opacity = interpolate(
    frame,
    [currentScene.from, currentScene.from + fadeInDuration, fadeOutStart, currentScene.to],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const translateY = interpolate(
    frame,
    [currentScene.from, currentScene.from + fadeInDuration],
    [20, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
    }
  );

  const position = currentScene.captionPosition || "bottom-center";
  let positionStyles = {};

  switch (position) {
    case "top-left":
      positionStyles = { top: 60, left: 60 };
      break;
    case "top-center":
      positionStyles = { top: 60, left: "50%", transform: `translateX(-50%) translateY(${translateY}px)` };
      break;
    case "bottom-center":
    default:
      positionStyles = { bottom: 80, left: "50%", transform: `translateX(-50%) translateY(${translateY}px)` };
      break;
  }

  return (
    <div
      style={{
        position: "absolute",
        opacity,
        zIndex: 500,
        pointerEvents: "none",
        ...positionStyles,
      }}
    >
      <div
        style={{
          background: "rgba(0, 0, 0, 0.75)",
          backdropFilter: "blur(12px)",
          borderRadius: 12,
          padding: "16px 32px",
          maxWidth: width * 0.6,
        }}
      >
        <span
          style={{
            fontFamily: font,
            fontSize: 28,
            fontWeight: 500,
            color: "#ffffff",
            lineHeight: 1.4,
            letterSpacing: "-0.01em",
          }}
        >
          {currentScene.caption}
        </span>
      </div>
    </div>
  );
}
