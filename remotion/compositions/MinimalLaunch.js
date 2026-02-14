import { AbsoluteFill, Video } from "remotion";
import ZoomCamera from "../components/ZoomCamera";
import AnimatedCursor from "../components/AnimatedCursor";
import CaptionOverlay from "../components/CaptionOverlay";
import ScreenFrame from "../components/ScreenFrame";
import TransitionEffect from "../components/TransitionEffect";

export default function MinimalLaunch({
  blueprint,
  events = [],
  videoSrc,
  fps = 30,
}) {
  const scenes = blueprint?.scenes || [];
  const globalStyle = blueprint?.globalStyle || {};
  const metadata = blueprint?.metadata || {};
  const width = metadata.width || 1920;
  const height = metadata.height || 1080;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <TransitionEffect scenes={scenes} fps={fps}>
        <ScreenFrame
          cornerRadius={globalStyle.cornerRadius || 16}
          shadow="none"
          width={width}
          height={height}
          padding={20}
        >
          <ZoomCamera
            scenes={scenes}
            events={events}
            fps={fps}
            width={width - 40}
            height={height - 40}
          >
            {videoSrc && (
              <Video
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
              style={globalStyle.cursorStyle || "dot"}
              color={globalStyle.cursorColor || "#ffffff"}
              scale={0.8}
              fps={fps}
            />
          </ZoomCamera>
        </ScreenFrame>
      </TransitionEffect>

      <CaptionOverlay
        scenes={scenes}
        font={globalStyle.font || "Geist"}
        fps={fps}
        width={width}
      />
    </AbsoluteFill>
  );
}
