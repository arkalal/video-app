import { interpolate, useCurrentFrame, Easing } from "remotion";

export default function PerspectiveContainer({
  children,
  rotateX = 0,
  rotateY = 0,
  rotateZ = 0,
  scale: targetScale = 1,
  perspective = 1500,
  animate = true,
  animationDuration = 45,
  originX = "center",
  originY = "center",
}) {
  const frame = useCurrentFrame();

  let currentRotateX = rotateX;
  let currentRotateY = rotateY;
  let currentRotateZ = rotateZ;
  let currentScale = targetScale;

  if (animate) {
    currentRotateX = interpolate(
      frame,
      [0, animationDuration],
      [0, rotateX],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.25, 0.1, 0.25, 1) }
    );
    currentRotateY = interpolate(
      frame,
      [0, animationDuration],
      [0, rotateY],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.25, 0.1, 0.25, 1) }
    );
    currentRotateZ = interpolate(
      frame,
      [0, animationDuration],
      [0, rotateZ],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.25, 0.1, 0.25, 1) }
    );
    currentScale = interpolate(
      frame,
      [0, animationDuration],
      [targetScale * 0.9, targetScale],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.25, 0.1, 0.25, 1) }
    );
  }

  return (
    <div
      style={{
        perspective: `${perspective}px`,
        perspectiveOrigin: `${originX} ${originY}`,
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          transform: `rotateX(${currentRotateX}deg) rotateY(${currentRotateY}deg) rotateZ(${currentRotateZ}deg) scale(${currentScale})`,
          transformStyle: "preserve-3d",
          width: "100%",
          height: "100%",
        }}
      >
        {children}
      </div>
    </div>
  );
}
