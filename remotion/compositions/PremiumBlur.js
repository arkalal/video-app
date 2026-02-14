import { AbsoluteFill, Video } from "remotion";
import ZoomCamera from "../components/ZoomCamera";
import AnimatedCursor from "../components/AnimatedCursor";
import CaptionOverlay from "../components/CaptionOverlay";
import ScreenFrame from "../components/ScreenFrame";
import TransitionEffect from "../components/TransitionEffect";

export default function PremiumBlur({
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
    <AbsoluteFill
      style={{
        background: "linear-gradient(145deg, #0a0a0a 0%, #111 40%, #0a0a0a 100%)",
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
          <Video
            src={videoSrc}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </AbsoluteFill>
      )}

      <AbsoluteFill>
        <TransitionEffect scenes={scenes} fps={fps}>
          <ScreenFrame
            cornerRadius={globalStyle.cornerRadius || 20}
            shadow="strong"
            width={width}
            height={height}
            padding={60}
          >
            <ZoomCamera
              scenes={scenes}
              events={events}
              fps={fps}
              width={width - 120}
              height={height - 120}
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
                style={globalStyle.cursorStyle || "ring"}
                color={globalStyle.cursorColor || "#ffffff"}
                scale={1.2}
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
    </AbsoluteFill>
  );
}
