import { interpolate, useCurrentFrame, Easing } from "remotion";

export default function CaptionOverlay({
  scene = null,
  scenes = [],
  font = "Geist",
  fps = 30,
  width = 1920,
  sceneStartFrame = 0,
}) {
  const frame = useCurrentFrame();

  let currentScene = scene;
  let localFrame = frame;
  let sceneDuration = 0;

  if (currentScene) {
    sceneDuration = currentScene.to - currentScene.from;
    localFrame = frame;
  } else {
    for (const s of scenes) {
      const sFrom = s.fromFrame ?? s.from ?? 0;
      const sTo = s.toFrame ?? s.to ?? 0;
      if (frame >= sFrom && frame <= sTo && s.caption) {
        currentScene = s;
        localFrame = frame - sFrom;
        sceneDuration = sTo - sFrom;
        break;
      }
    }
  }

  if (!currentScene) return null;

  const captionText =
    typeof currentScene.caption === "object"
      ? currentScene.caption.text
      : currentScene.caption;
  const captionStyle =
    typeof currentScene.caption === "object"
      ? currentScene.caption.style || "default"
      : "default";
  const captionAnimation =
    typeof currentScene.caption === "object"
      ? currentScene.caption.animation || "fade"
      : "fade";
  const captionPosition =
    typeof currentScene.caption === "object"
      ? currentScene.caption.position ||
        currentScene.captionPosition ||
        "bottom-center"
      : currentScene.captionPosition || "bottom-center";

  if (!captionText) return null;

  const fadeInDuration = Math.min(15, sceneDuration * 0.15);
  const fadeOutStart = sceneDuration - fadeInDuration;

  const opacity = interpolate(
    localFrame,
    [0, fadeInDuration, fadeOutStart, sceneDuration],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  let animTransform = "";
  if (captionAnimation === "slide-up" || captionAnimation === "fade") {
    const ty = interpolate(localFrame, [0, fadeInDuration], [20, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
    });
    animTransform = `translateY(${ty}px)`;
  } else if (captionAnimation === "typewriter") {
    animTransform = "";
  }

  let positionStyles = {};
  switch (captionPosition) {
    case "top-left":
      positionStyles = { top: 60, left: 60, transform: animTransform };
      break;
    case "top-center":
      positionStyles = {
        top: 60,
        left: "50%",
        transform: `translateX(-50%) ${animTransform}`,
      };
      break;
    case "center":
      positionStyles = {
        top: "50%",
        left: "50%",
        transform: `translate(-50%, -50%) ${animTransform}`,
      };
      break;
    case "bottom-center":
    default:
      positionStyles = {
        bottom: 80,
        left: "50%",
        transform: `translateX(-50%) ${animTransform}`,
      };
      break;
  }

  let visibleText = captionText;
  if (captionAnimation === "typewriter") {
    const charsPerFrame = captionText.length / Math.max(fadeInDuration * 2, 1);
    const visibleChars = Math.min(
      Math.floor(localFrame * charsPerFrame),
      captionText.length,
    );
    visibleText = captionText.substring(0, visibleChars);
  }

  const textStyle = getTextStyle(captionStyle, font);
  const bgStyle = getBgStyle(captionStyle);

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
          borderRadius: 12,
          padding: "16px 32px",
          maxWidth: width * 0.6,
          ...bgStyle,
        }}
      >
        <span style={textStyle}>{visibleText}</span>
      </div>
    </div>
  );
}

function getTextStyle(captionStyle, font) {
  const base = {
    fontFamily: font,
    fontSize: 28,
    fontWeight: 500,
    lineHeight: 1.4,
    letterSpacing: "-0.01em",
  };

  switch (captionStyle) {
    case "gradient":
      return {
        ...base,
        fontWeight: 600,
        fontSize: 32,
        background:
          "linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        backgroundClip: "text",
      };

    case "glow":
      return {
        ...base,
        color: "#ffffff",
        textShadow:
          "0 0 20px rgba(255,255,255,0.5), 0 0 40px rgba(255,255,255,0.2)",
      };

    case "minimal":
      return {
        ...base,
        color: "#ffffff",
        fontWeight: 400,
        fontSize: 24,
      };

    case "default":
    default:
      return {
        ...base,
        color: "#ffffff",
      };
  }
}

function getBgStyle(captionStyle) {
  switch (captionStyle) {
    case "gradient":
      return {
        background: "rgba(0, 0, 0, 0.85)",
        backdropFilter: "blur(16px)",
      };

    case "glow":
      return {
        background: "rgba(0, 0, 0, 0.6)",
        backdropFilter: "blur(20px)",
        border: "1px solid rgba(255,255,255,0.1)",
      };

    case "minimal":
      return {
        background: "transparent",
        padding: "8px 0",
      };

    case "default":
    default:
      return {
        background: "rgba(0, 0, 0, 0.75)",
        backdropFilter: "blur(12px)",
      };
  }
}
