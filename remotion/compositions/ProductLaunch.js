import {
  AbsoluteFill,
  OffthreadVideo,
  interpolate,
  useCurrentFrame,
  Easing,
} from "remotion";
import KeyframedCamera from "../components/KeyframedCamera";
import AnimatedCursor from "../components/AnimatedCursor";
import CaptionOverlay from "../components/CaptionOverlay";
import CursorSpotlight from "../components/CursorSpotlight";
import PerspectiveContainer from "../components/PerspectiveContainer";
import DeviceFrame from "../components/DeviceFrame";
import GradientBackground from "../components/GradientBackground";
import { normalizeScenes, getCurrentSceneAtFrame } from "../utils/sceneUtils";

export default function ProductLaunch({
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

  const bgConfig = globalStyle.background || {};
  const bgColors = bgConfig.colors || ["#667eea", "#764ba2"];
  const bgDirection = bgConfig.direction || "135deg";
  const bgNoise = bgConfig.noise !== undefined ? bgConfig.noise : true;
  const bgNoiseOpacity = bgConfig.noiseOpacity || 0.04;

  const frameConfig = globalStyle.frame || {};
  const cursorConfig = globalStyle.cursor || {};
  const deviceType = frameConfig.deviceType || "browser";

  const padding = 80;
  const innerW = width - padding * 2;
  const innerH = height - padding * 2;

  const deviceW = deviceType === "browser" ? innerW : innerW * 0.9;
  const deviceH = deviceType === "browser" ? innerH : innerH * 0.85;
  const videoAreaH = deviceType === "browser" ? deviceH - 36 : deviceH;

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
  const showSpotlight = cursorStyle === "spotlight";
  const spotlightRadius = currentScene?.cursor?.spotlightRadius || 150;
  const spotlightDim = currentScene?.cursor?.spotlightDim || 0.6;

  const zoomKeyframes = blueprint?.zoomKeyframes || [];
  const autoZoomClicks = blueprint?.autoZoomClicks ?? false;
  const autoZoomLevel = blueprint?.autoZoomLevel ?? 1.6;

  const tiltConfig = blueprint?.tilt || {};
  const hasTilt = tiltConfig.enabled || false;
  const tiltRotateX = tiltConfig.rotateX || 0;
  const tiltRotateY = tiltConfig.rotateY || 0;
  const tiltPerspective = tiltConfig.perspective || 1000;

  const cropConfig = blueprint?.crop || {};
  const cropTop = cropConfig.top || 0;
  const cropBottom = cropConfig.bottom || 0;
  const cropLeft = cropConfig.left || 0;
  const cropRight = cropConfig.right || 0;
  const hasCrop =
    cropTop > 0 || cropBottom > 0 || cropLeft > 0 || cropRight > 0;

  const entryScale = interpolate(frame, [0, 40], [0.85, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
  });
  const entryOpacity = interpolate(frame, [0, 25], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const entryY = interpolate(frame, [0, 40], [40, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
  });

  const tiltTransform = hasTilt
    ? `perspective(${tiltPerspective}px) rotateX(${tiltRotateX}deg) rotateY(${tiltRotateY}deg)`
    : "";

  const videoStyle = hasCrop
    ? {
        width: `calc(100% + ${cropLeft + cropRight}px)`,
        height: `calc(100% + ${cropTop + cropBottom}px)`,
        objectFit: "cover",
        marginTop: -cropTop,
        marginLeft: -cropLeft,
      }
    : {
        width: "100%",
        height: "100%",
        objectFit: "cover",
      };

  const deviceContent = (
    <div
      style={{
        transform: `scale(${entryScale}) translateY(${entryY}px) ${tiltTransform}`,
        opacity: entryOpacity,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width,
        height,
        transformStyle: hasTilt ? "preserve-3d" : "flat",
      }}
    >
      <DeviceFrame
        type={deviceType}
        width={deviceW}
        height={deviceH}
        cornerRadius={frameConfig.cornerRadius || 12}
        shadow={frameConfig.shadow || "strong"}
        animate={false}
      >
        <KeyframedCamera
          scenes={normalized}
          events={events}
          fps={fps}
          width={deviceW}
          height={videoAreaH}
          zoomKeyframes={zoomKeyframes}
          autoZoomClicks={autoZoomClicks}
          autoZoomLevel={autoZoomLevel}
        >
          <div style={{ width: "100%", height: "100%", overflow: "hidden" }}>
            {videoSrc && <OffthreadVideo src={videoSrc} style={videoStyle} />}
          </div>

          {showSpotlight && (
            <CursorSpotlight
              events={events}
              fps={fps}
              radius={spotlightRadius}
              dimOpacity={spotlightDim}
              width={deviceW}
              height={videoAreaH}
            />
          )}

          <AnimatedCursor
            events={events}
            style={cursorStyle}
            color={cursorColor}
            size={cursorSize}
            scale={1}
            fps={fps}
            showRipple={showRipple}
            showTrail={showTrail}
            rippleColor={cursorConfig.rippleColor || cursorColor}
          />
        </KeyframedCamera>
      </DeviceFrame>
    </div>
  );

  return (
    <AbsoluteFill>
      <GradientBackground
        colors={bgColors}
        direction={bgDirection}
        animate={true}
        noise={bgNoise}
        noiseOpacity={bgNoiseOpacity}
        width={width}
        height={height}
      >
        <AbsoluteFill
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {deviceContent}
        </AbsoluteFill>

        <CaptionOverlay
          scenes={normalized}
          font={globalStyle.typography?.font || globalStyle.font || "Geist"}
          fps={fps}
          width={width}
        />
      </GradientBackground>
    </AbsoluteFill>
  );
}
