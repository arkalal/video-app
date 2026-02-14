import { interpolate, useCurrentFrame, Easing } from "remotion";

export default function TransitionEffect({
  children,
  scenes = [],
  fps = 30,
}) {
  const frame = useCurrentFrame();

  let transitionOpacity = 1;
  let transitionTransform = "none";

  for (let i = 0; i < scenes.length; i++) {
    const scene = scenes[i];
    const transitionDuration = 10;

    if (frame >= scene.from && frame < scene.from + transitionDuration) {
      const progress = interpolate(
        frame,
        [scene.from, scene.from + transitionDuration],
        [0, 1],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.25, 0.1, 0.25, 1) }
      );

      switch (scene.transition) {
        case "fade":
          transitionOpacity = progress;
          break;
        case "slide-left":
          transitionOpacity = progress;
          transitionTransform = `translateX(${(1 - progress) * 40}px)`;
          break;
        case "slide-up":
          transitionOpacity = progress;
          transitionTransform = `translateY(${(1 - progress) * 40}px)`;
          break;
        case "cut":
        default:
          break;
      }
      break;
    }
  }

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        opacity: transitionOpacity,
        transform: transitionTransform,
        willChange: "opacity, transform",
      }}
    >
      {children}
    </div>
  );
}
