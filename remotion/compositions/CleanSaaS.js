import { AbsoluteFill, Video, staticFile } from "remotion";
import ZoomCamera from "../components/ZoomCamera";
import AnimatedCursor from "../components/AnimatedCursor";
import CaptionOverlay from "../components/CaptionOverlay";
import BackgroundBlur from "../components/BackgroundBlur";
import ScreenFrame from "../components/ScreenFrame";
import TransitionEffect from "../components/TransitionEffect";

export default function CleanSaaS({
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
      <BackgroundBlur
        enabled={globalStyle.blurBackground !== false}
        color="#000000"
        width={width}
        height={height}
      >
        <TransitionEffect scenes={scenes} fps={fps}>
          <ScreenFrame
            cornerRadius={globalStyle.cornerRadius || 24}
            shadow={globalStyle.shadow || "soft"}
            width={width}
            height={height}
            padding={40}
          >
            <ZoomCamera
              scenes={scenes}
              events={events}
              fps={fps}
              width={width - 80}
              height={height - 80}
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
                scale={1}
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
      </BackgroundBlur>
    </AbsoluteFill>
  );
}
