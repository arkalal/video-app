import { AbsoluteFill, OffthreadVideo, useCurrentFrame } from "remotion";
import KeyframedCamera from "../components/KeyframedCamera";
import AnimatedCursor from "../components/AnimatedCursor";
import CaptionOverlay from "../components/CaptionOverlay";
import ScreenFrame from "../components/ScreenFrame";
import CursorSpotlight from "../components/CursorSpotlight";
import { normalizeScenes, getCurrentSceneAtFrame } from "../utils/sceneUtils";

export default function PremiumBlur({
  blueprint,
  events = [],
  videoSrc,
  fps = 30,
}) {
  const frame = useCurrentFrame();
  const scenes = blueprint?.scenes || [];
  const globalStyle = blueprint?.globalStyle || {};
  const metadata = blueprint?.metadata || {};
  const width = metadata.width || 1920;
  const height = metadata.height || 1080;

  const bgGradient =
    globalStyle.background && globalStyle.background.colors
      ? globalStyle.background
      : null;
  const frameConfig = globalStyle.frame || {};
  const cursorConfig = globalStyle.cursor || {};
  const padding = 60;
  const innerW = width - padding * 2;
  const innerH = height - padding * 2;

  const normalized = normalizeScenes(scenes, fps);
  const currentScene = getCurrentSceneAtFrame(normalized, frame);

  const cursorStyle =
    currentScene?.cursor?.style ||
    cursorConfig.style ||
    globalStyle.cursorStyle ||
    "ring";
  const cursorColor =
    currentScene?.cursor?.color ||
    cursorConfig.color ||
    globalStyle.cursorColor ||
    "#ffffff";
  const cursorSize = cursorConfig.size || 12;
  const showRipple =
    currentScene?.cursor?.showRipple !== undefined
      ? currentScene.cursor.showRipple
      : true;
  const showTrail = currentScene?.cursor?.showTrail || false;
  const showSpotlight = cursorStyle === "spotlight";
  const spotlightRadius = currentScene?.cursor?.spotlightRadius || 150;
  const spotlightDim = currentScene?.cursor?.spotlightDim || 0.6;

  const zoomKeyframes = blueprint?.zoomKeyframes || [];
  const autoZoomClicks = blueprint?.autoZoomClicks ?? false;
  const autoZoomLevel = blueprint?.autoZoomLevel ?? 1.6;

  return (
    <AbsoluteFill
      style={{
        background: bgGradient
          ? `linear-gradient(${bgGradient.direction || "145deg"}, ${bgGradient.colors.join(", ")})`
          : "linear-gradient(145deg, #0a0a0a 0%, #111 40%, #0a0a0a 100%)",
      }}
    >
      {videoSrc && (
        <AbsoluteFill
          style={{
            filter: "blur(60px) brightness(0.3) saturate(1.5)",
            transform: "scale(1.2)",
            opacity: 0.5,
          }}
        >
          <OffthreadVideo
            src={videoSrc}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </AbsoluteFill>
      )}

      <AbsoluteFill>
        <ScreenFrame
          cornerRadius={
            frameConfig.cornerRadius || globalStyle.cornerRadius || 20
          }
          shadow={frameConfig.shadow || "strong"}
          border={frameConfig.border || "subtle"}
          width={width}
          height={height}
          padding={padding}
        >
          <KeyframedCamera
            scenes={normalized}
            events={events}
            fps={fps}
            width={innerW}
            height={innerH}
            zoomKeyframes={zoomKeyframes}
            autoZoomClicks={autoZoomClicks}
            autoZoomLevel={autoZoomLevel}
          >
            {videoSrc && (
              <OffthreadVideo
                src={videoSrc}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
            )}

            {showSpotlight && (
              <CursorSpotlight
                events={events}
                fps={fps}
                radius={spotlightRadius}
                dimOpacity={spotlightDim}
                width={innerW}
                height={innerH}
              />
            )}

            <AnimatedCursor
              events={events}
              style={cursorStyle}
              color={cursorColor}
              size={cursorSize}
              scale={1.2}
              fps={fps}
              showRipple={showRipple}
              showTrail={showTrail}
              rippleColor={cursorConfig.rippleColor || cursorColor}
            />
          </KeyframedCamera>
        </ScreenFrame>

        <CaptionOverlay
          scenes={normalized}
          font={globalStyle.typography?.font || globalStyle.font || "Geist"}
          fps={fps}
          width={width}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
