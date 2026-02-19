import { interpolate, useCurrentFrame, Easing, spring } from "remotion";

const EASE = Easing.bezier(0.25, 0.1, 0.25, 1);

function deriveKeyframesFromScenes(scenes, events, fps, width, height) {
  if (!scenes || scenes.length === 0) return [];

  const keyframes = [];

  scenes.forEach((scene) => {
    const fromFrame = scene.fromFrame ?? scene.from ?? 0;
    const toFrame = scene.toFrame ?? scene.to ?? 0;
    const fromMs = scene.fromMs ?? (fromFrame / fps) * 1000;
    const toMs = scene.toMs ?? (toFrame / fps) * 1000;
    const duration = toFrame - fromFrame;
    if (duration <= 0) return;

    const cameraType =
      typeof scene.camera === "object"
        ? scene.camera?.type || "static"
        : scene.camera || "static";
    const intensity =
      typeof scene.camera === "object" ? scene.camera?.intensity || 1 : 1;

    switch (cameraType) {
      case "slow-zoom-in":
        keyframes.push({
          frame: fromFrame,
          scale: 1,
          x: 0,
          y: 0,
          tiltX: 0,
          tiltY: 0,
          easing: "ease",
        });
        keyframes.push({
          frame: toFrame,
          scale: 1 + 0.15 * intensity,
          x: 0,
          y: 0,
          tiltX: 0,
          tiltY: 0,
          easing: "ease",
        });
        break;

      case "zoom-to-cursor": {
        const clickEvents = (events || []).filter((e) => e.type === "click");
        const sceneClicks = clickEvents.filter(
          (c) => c.t >= fromMs && c.t <= toMs,
        );
        const targetClick = sceneClicks[0] || null;

        if (targetClick) {
          const targetX = (targetClick.x / width - 0.5) * -200 * intensity;
          const targetY = (targetClick.y / height - 0.5) * -200 * intensity;
          const zoomMax = 1 + 0.6 * intensity;
          const midFrame1 = fromFrame + Math.round(duration * 0.3);
          const midFrame2 = fromFrame + Math.round(duration * 0.7);

          keyframes.push({
            frame: fromFrame,
            scale: 1,
            x: 0,
            y: 0,
            tiltX: 0,
            tiltY: 0,
            easing: "ease",
          });
          keyframes.push({
            frame: midFrame1,
            scale: zoomMax,
            x: targetX,
            y: targetY,
            tiltX: 0,
            tiltY: 0,
            easing: "ease",
          });
          keyframes.push({
            frame: midFrame2,
            scale: zoomMax,
            x: targetX,
            y: targetY,
            tiltX: 0,
            tiltY: 0,
            easing: "ease",
          });
          keyframes.push({
            frame: toFrame,
            scale: 1,
            x: 0,
            y: 0,
            tiltX: 0,
            tiltY: 0,
            easing: "ease",
          });
        } else {
          keyframes.push({
            frame: fromFrame,
            scale: 1,
            x: 0,
            y: 0,
            tiltX: 0,
            tiltY: 0,
            easing: "ease",
          });
          keyframes.push({
            frame: toFrame,
            scale: 1,
            x: 0,
            y: 0,
            tiltX: 0,
            tiltY: 0,
            easing: "ease",
          });
        }
        break;
      }

      case "pan-left":
        keyframes.push({
          frame: fromFrame,
          scale: 1,
          x: 0,
          y: 0,
          tiltX: 0,
          tiltY: 0,
          easing: "ease",
        });
        keyframes.push({
          frame: toFrame,
          scale: 1,
          x: -80 * intensity,
          y: 0,
          tiltX: 0,
          tiltY: 0,
          easing: "ease",
        });
        break;

      case "pan-right":
        keyframes.push({
          frame: fromFrame,
          scale: 1,
          x: 0,
          y: 0,
          tiltX: 0,
          tiltY: 0,
          easing: "ease",
        });
        keyframes.push({
          frame: toFrame,
          scale: 1,
          x: 80 * intensity,
          y: 0,
          tiltX: 0,
          tiltY: 0,
          easing: "ease",
        });
        break;

      case "pull-back":
        keyframes.push({
          frame: fromFrame,
          scale: 1 + 0.1 * intensity,
          x: 0,
          y: 0,
          tiltX: 0,
          tiltY: 0,
          easing: "ease",
        });
        keyframes.push({
          frame: toFrame,
          scale: 1,
          x: 0,
          y: 0,
          tiltX: 0,
          tiltY: 0,
          easing: "ease",
        });
        break;

      case "ken-burns":
        keyframes.push({
          frame: fromFrame,
          scale: 1,
          x: 0,
          y: 0,
          tiltX: 0,
          tiltY: 0,
          easing: "ease",
        });
        keyframes.push({
          frame: toFrame,
          scale: 1 + 0.12 * intensity,
          x: -40 * intensity,
          y: -20 * intensity,
          tiltX: 0,
          tiltY: 0,
          easing: "ease",
        });
        break;

      case "smooth-follow": {
        const moveEvents = (events || []).filter((e) => e.type === "move");
        const sceneMovesAtStart = moveEvents.filter(
          (m) => m.t >= fromMs && m.t <= fromMs + 500,
        );
        const sceneMovesAtEnd = moveEvents.filter(
          (m) => m.t >= toMs - 500 && m.t <= toMs,
        );
        const startPos = sceneMovesAtStart[0] || {
          x: width / 2,
          y: height / 2,
        };
        const endPos = sceneMovesAtEnd[sceneMovesAtEnd.length - 1] || startPos;

        keyframes.push({
          frame: fromFrame,
          scale: 1.08 * intensity,
          x: (startPos.x / width - 0.5) * -60 * intensity,
          y: (startPos.y / height - 0.5) * -40 * intensity,
          tiltX: 0,
          tiltY: 0,
          easing: "ease",
        });
        keyframes.push({
          frame: toFrame,
          scale: 1.08 * intensity,
          x: (endPos.x / width - 0.5) * -60 * intensity,
          y: (endPos.y / height - 0.5) * -40 * intensity,
          tiltX: 0,
          tiltY: 0,
          easing: "ease",
        });
        break;
      }

      case "static":
      default:
        keyframes.push({
          frame: fromFrame,
          scale: 1,
          x: 0,
          y: 0,
          tiltX: 0,
          tiltY: 0,
          easing: "ease",
        });
        keyframes.push({
          frame: toFrame,
          scale: 1,
          x: 0,
          y: 0,
          tiltX: 0,
          tiltY: 0,
          easing: "ease",
        });
        break;
    }
  });

  keyframes.sort((a, b) => a.frame - b.frame);

  const deduped = [];
  for (let i = 0; i < keyframes.length; i++) {
    if (i === 0 || keyframes[i].frame !== keyframes[i - 1].frame) {
      deduped.push(keyframes[i]);
    }
  }

  return deduped;
}

function interpolateKeyframes(keyframes, frame) {
  if (keyframes.length === 0) {
    return { scale: 1, x: 0, y: 0, tiltX: 0, tiltY: 0 };
  }

  if (frame <= keyframes[0].frame) {
    return keyframes[0];
  }

  if (frame >= keyframes[keyframes.length - 1].frame) {
    return keyframes[keyframes.length - 1];
  }

  let prev = keyframes[0];
  let next = keyframes[keyframes.length - 1];
  for (let i = 0; i < keyframes.length - 1; i++) {
    if (keyframes[i].frame <= frame && keyframes[i + 1].frame >= frame) {
      prev = keyframes[i];
      next = keyframes[i + 1];
      break;
    }
  }

  if (prev.frame === next.frame) return prev;

  const progress = interpolate(frame, [prev.frame, next.frame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const eased = interpolate(progress, [0, 1], [0, 1], { easing: EASE });

  return {
    scale: prev.scale + (next.scale - prev.scale) * eased,
    x: prev.x + (next.x - prev.x) * eased,
    y: prev.y + (next.y - prev.y) * eased,
    tiltX: prev.tiltX + (next.tiltX - prev.tiltX) * eased,
    tiltY: prev.tiltY + (next.tiltY - prev.tiltY) * eased,
  };
}

function convertZoomKeyframesToCamera(zoomKeyframes, fps, width, height) {
  if (!zoomKeyframes || zoomKeyframes.length === 0) return [];

  const cameraKeyframes = [];

  zoomKeyframes.forEach((zoom) => {
    const fromFrame = Math.round((zoom.from / 1000) * fps);
    const toFrame = Math.round((zoom.to / 1000) * fps);
    const midFrame = Math.round((fromFrame + toFrame) / 2);

    const targetX =
      zoom.targetX !== undefined ? (zoom.targetX / width - 0.5) * -100 : 0;
    const targetY =
      zoom.targetY !== undefined ? (zoom.targetY / height - 0.5) * -100 : 0;

    cameraKeyframes.push({
      frame: fromFrame,
      scale: 1,
      x: 0,
      y: 0,
      tiltX: 0,
      tiltY: 0,
      easing: "ease",
    });

    cameraKeyframes.push({
      frame: Math.round(fromFrame + (toFrame - fromFrame) * 0.2),
      scale: zoom.zoomLevel || 1.5,
      x: targetX,
      y: targetY,
      tiltX: 0,
      tiltY: 0,
      easing: zoom.easing || "ease",
    });

    cameraKeyframes.push({
      frame: Math.round(fromFrame + (toFrame - fromFrame) * 0.8),
      scale: zoom.zoomLevel || 1.5,
      x: targetX,
      y: targetY,
      tiltX: 0,
      tiltY: 0,
      easing: zoom.easing || "ease",
    });

    cameraKeyframes.push({
      frame: toFrame,
      scale: 1,
      x: 0,
      y: 0,
      tiltX: 0,
      tiltY: 0,
      easing: "ease",
    });
  });

  return cameraKeyframes;
}

function generateAutoZoomClickKeyframes(
  events,
  fps,
  width,
  height,
  zoomLevel = 1.6,
  holdMs = 800,
) {
  const clickEvents = (events || []).filter((e) => e.type === "click");
  if (clickEvents.length === 0) return [];

  const cameraKeyframes = [];

  clickEvents.forEach((click) => {
    const clickFrame = Math.round((click.t / 1000) * fps);
    const zoomInFrame = Math.max(0, clickFrame - Math.round(fps * 0.3));
    const holdEndFrame = clickFrame + Math.round((holdMs / 1000) * fps);
    const zoomOutFrame = holdEndFrame + Math.round(fps * 0.3);

    const targetX = (click.x / width - 0.5) * -150;
    const targetY = (click.y / height - 0.5) * -150;

    cameraKeyframes.push({
      frame: zoomInFrame,
      scale: 1,
      x: 0,
      y: 0,
      tiltX: 0,
      tiltY: 0,
      easing: "ease",
    });

    cameraKeyframes.push({
      frame: clickFrame,
      scale: zoomLevel,
      x: targetX,
      y: targetY,
      tiltX: 0,
      tiltY: 0,
      easing: "ease",
    });

    cameraKeyframes.push({
      frame: holdEndFrame,
      scale: zoomLevel,
      x: targetX,
      y: targetY,
      tiltX: 0,
      tiltY: 0,
      easing: "ease",
    });

    cameraKeyframes.push({
      frame: zoomOutFrame,
      scale: 1,
      x: 0,
      y: 0,
      tiltX: 0,
      tiltY: 0,
      easing: "ease",
    });
  });

  return cameraKeyframes;
}

export default function KeyframedCamera({
  children,
  scenes = [],
  events = [],
  fps = 30,
  width = 1920,
  height = 1080,
  customKeyframes = null,
  zoomKeyframes = [],
  autoZoomClicks = false,
  autoZoomLevel = 1.6,
}) {
  const frame = useCurrentFrame();

  let keyframes =
    customKeyframes ||
    deriveKeyframesFromScenes(scenes, events, fps, width, height);

  if (zoomKeyframes && zoomKeyframes.length > 0) {
    const editorZoomKfs = convertZoomKeyframesToCamera(
      zoomKeyframes,
      fps,
      width,
      height,
    );
    keyframes = [...keyframes, ...editorZoomKfs];
    keyframes.sort((a, b) => a.frame - b.frame);
  }

  if (autoZoomClicks) {
    const autoZoomKfs = generateAutoZoomClickKeyframes(
      events,
      fps,
      width,
      height,
      autoZoomLevel,
    );
    keyframes = [...keyframes, ...autoZoomKfs];
    keyframes.sort((a, b) => a.frame - b.frame);
  }

  const cam = interpolateKeyframes(keyframes, frame);

  const hasTilt = cam.tiltX !== 0 || cam.tiltY !== 0;

  return (
    <div
      style={{
        width,
        height,
        overflow: "hidden",
        position: "relative",
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          transform: hasTilt
            ? `perspective(1500px) rotateX(${cam.tiltX}deg) rotateY(${cam.tiltY}deg) scale(${cam.scale}) translate(${cam.x}px, ${cam.y}px)`
            : `scale(${cam.scale}) translate(${cam.x}px, ${cam.y}px)`,
          transformOrigin: "center center",
          willChange: "transform",
        }}
      >
        {children}
      </div>
    </div>
  );
}

export { deriveKeyframesFromScenes, interpolateKeyframes };
