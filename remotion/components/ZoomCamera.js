import { interpolate, useCurrentFrame, Easing } from "remotion";

export default function ZoomCamera({
  children,
  scenes = [],
  events = [],
  fps = 30,
  width = 1920,
  height = 1080,
}) {
  const frame = useCurrentFrame();

  let currentScene = scenes[0];
  for (const scene of scenes) {
    if (frame >= scene.from && frame <= scene.to) {
      currentScene = scene;
      break;
    }
  }

  if (!currentScene) {
    return <div style={{ width, height, overflow: "hidden" }}>{children}</div>;
  }

  const sceneProgress = interpolate(
    frame,
    [currentScene.from, currentScene.to],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  let scale = 1;
  let translateX = 0;
  let translateY = 0;

  switch (currentScene.camera) {
    case "slow-zoom-in":
      scale = interpolate(sceneProgress, [0, 1], [1, 1.15], {
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      });
      break;

    case "zoom-to-cursor": {
      const clickEvents = events.filter((e) => e.type === "click");
      const currentTimeMs = (frame / fps) * 1000;
      const nearestClick = clickEvents.reduce((nearest, click) => {
        if (!nearest) return click;
        return Math.abs(click.t - currentTimeMs) < Math.abs(nearest.t - currentTimeMs)
          ? click
          : nearest;
      }, null);

      if (nearestClick) {
        const targetX = (nearestClick.x / width - 0.5) * -1;
        const targetY = (nearestClick.y / height - 0.5) * -1;

        scale = interpolate(sceneProgress, [0, 0.3, 0.7, 1], [1, 1.6, 1.6, 1], {
          easing: Easing.bezier(0.25, 0.1, 0.25, 1),
        });

        const zoomProgress = interpolate(sceneProgress, [0, 0.3, 0.7, 1], [0, 1, 1, 0], {
          easing: Easing.bezier(0.25, 0.1, 0.25, 1),
        });

        translateX = targetX * 200 * zoomProgress;
        translateY = targetY * 200 * zoomProgress;
      }
      break;
    }

    case "pan-left":
      translateX = interpolate(sceneProgress, [0, 1], [0, -80], {
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      });
      break;

    case "pan-right":
      translateX = interpolate(sceneProgress, [0, 1], [0, 80], {
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      });
      break;

    case "pull-back":
      scale = interpolate(sceneProgress, [0, 1], [1.1, 1], {
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      });
      break;

    default:
      break;
  }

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
          transform: `scale(${scale}) translate(${translateX}px, ${translateY}px)`,
          transformOrigin: "center center",
          willChange: "transform",
        }}
      >
        {children}
      </div>
    </div>
  );
}
