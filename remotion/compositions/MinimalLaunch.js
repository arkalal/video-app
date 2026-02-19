import { AbsoluteFill, OffthreadVideo, useCurrentFrame } from "remotion";
import KeyframedCamera from "../components/KeyframedCamera";
import AnimatedCursor from "../components/AnimatedCursor";
import CaptionOverlay from "../components/CaptionOverlay";
import ScreenFrame from "../components/ScreenFrame";
import { normalizeScenes, getCurrentSceneAtFrame } from "../utils/sceneUtils";

export default function MinimalLaunch({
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

  const cursorConfig = globalStyle.cursor || {};
  const frameConfig = globalStyle.frame || {};
  const padding = 20;
  const innerW = width - padding * 2;
  const innerH = height - padding * 2;

  const normalized = normalizeScenes(scenes, fps);
  const currentScene = getCurrentSceneAtFrame(normalized, frame);

  const cursorStyle =
    currentScene?.cursor?.style ||
    cursorConfig.style ||
    globalStyle.cursorStyle ||
    "dot";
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

  const zoomKeyframes = blueprint?.zoomKeyframes || [];
  const autoZoomClicks = blueprint?.autoZoomClicks ?? false;
  const autoZoomLevel = blueprint?.autoZoomLevel ?? 1.6;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <ScreenFrame
        cornerRadius={
          frameConfig.cornerRadius || globalStyle.cornerRadius || 16
        }
        shadow={frameConfig.shadow || "none"}
        border={frameConfig.border || "none"}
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

          <AnimatedCursor
            events={events}
            style={cursorStyle}
            color={cursorColor}
            size={cursorSize}
            scale={0.8}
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
  );
}
