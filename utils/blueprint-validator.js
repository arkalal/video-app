/**
 * Blueprint Validator
 * Validates the Motion Blueprint JSON returned by the AI planner.
 */

const VALID_ACTIONS = ["intro", "focus", "highlight", "transition", "outro"];
const VALID_CAMERAS = [
  "static",
  "slow-zoom-in",
  "zoom-to-cursor",
  "pan-left",
  "pan-right",
  "pull-back",
];
const VALID_FOCUS = ["cursor-click", "region", "full-screen"];
const VALID_TRANSITIONS = ["fade", "slide-left", "slide-up", "cut"];
const VALID_PRESETS = ["clean-saas", "premium-blur", "minimal-launch"];
const VALID_SHADOWS = ["none", "soft", "strong"];
const VALID_CURSOR_STYLES = ["dot", "arrow", "ring"];

export function validateBlueprint(blueprint) {
  const errors = [];

  if (!blueprint) {
    return { valid: false, errors: ["Blueprint is null or undefined"] };
  }

  if (!blueprint.scenes || !Array.isArray(blueprint.scenes)) {
    errors.push("Missing or invalid 'scenes' array");
  } else {
    blueprint.scenes.forEach((scene, index) => {
      if (typeof scene.from !== "number" || typeof scene.to !== "number") {
        errors.push(`Scene ${index}: 'from' and 'to' must be numbers`);
      }
      if (scene.from >= scene.to) {
        errors.push(`Scene ${index}: 'from' must be less than 'to'`);
      }
      if (scene.action && !VALID_ACTIONS.includes(scene.action)) {
        errors.push(
          `Scene ${index}: invalid action '${scene.action}'. Valid: ${VALID_ACTIONS.join(", ")}`
        );
      }
      if (scene.camera && !VALID_CAMERAS.includes(scene.camera)) {
        errors.push(
          `Scene ${index}: invalid camera '${scene.camera}'. Valid: ${VALID_CAMERAS.join(", ")}`
        );
      }
      if (scene.focus && !VALID_FOCUS.includes(scene.focus)) {
        errors.push(
          `Scene ${index}: invalid focus '${scene.focus}'. Valid: ${VALID_FOCUS.join(", ")}`
        );
      }
      if (scene.transition && !VALID_TRANSITIONS.includes(scene.transition)) {
        errors.push(
          `Scene ${index}: invalid transition '${scene.transition}'. Valid: ${VALID_TRANSITIONS.join(", ")}`
        );
      }
    });
  }

  if (blueprint.globalStyle) {
    const gs = blueprint.globalStyle;
    if (gs.preset && !VALID_PRESETS.includes(gs.preset)) {
      errors.push(`Invalid globalStyle.preset '${gs.preset}'`);
    }
    if (gs.shadow && !VALID_SHADOWS.includes(gs.shadow)) {
      errors.push(`Invalid globalStyle.shadow '${gs.shadow}'`);
    }
    if (gs.cursorStyle && !VALID_CURSOR_STYLES.includes(gs.cursorStyle)) {
      errors.push(`Invalid globalStyle.cursorStyle '${gs.cursorStyle}'`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function sanitizeBlueprint(blueprint) {
  if (!blueprint || !blueprint.scenes) return null;

  const sanitized = {
    scenes: blueprint.scenes.map((scene, index) => ({
      id: scene.id || `scene_${index + 1}`,
      from: Number(scene.from) || 0,
      to: Number(scene.to) || 0,
      action: VALID_ACTIONS.includes(scene.action) ? scene.action : "focus",
      camera: VALID_CAMERAS.includes(scene.camera) ? scene.camera : "static",
      focus: VALID_FOCUS.includes(scene.focus) ? scene.focus : "full-screen",
      caption: typeof scene.caption === "string" ? scene.caption : "",
      captionPosition: scene.captionPosition || "bottom-center",
      transition: VALID_TRANSITIONS.includes(scene.transition)
        ? scene.transition
        : "fade",
    })),
    globalStyle: {
      preset: blueprint.globalStyle?.preset || "clean-saas",
      blurBackground:
        blueprint.globalStyle?.blurBackground !== undefined
          ? blueprint.globalStyle.blurBackground
          : true,
      cornerRadius: Number(blueprint.globalStyle?.cornerRadius) || 24,
      shadow: VALID_SHADOWS.includes(blueprint.globalStyle?.shadow)
        ? blueprint.globalStyle.shadow
        : "soft",
      font: blueprint.globalStyle?.font || "Geist",
      cursorStyle: VALID_CURSOR_STYLES.includes(
        blueprint.globalStyle?.cursorStyle
      )
        ? blueprint.globalStyle.cursorStyle
        : "dot",
      cursorColor: blueprint.globalStyle?.cursorColor || "#ffffff",
    },
    metadata: {
      duration: Number(blueprint.metadata?.duration) || 0,
      fps: Number(blueprint.metadata?.fps) || 30,
      width: Number(blueprint.metadata?.width) || 1920,
      height: Number(blueprint.metadata?.height) || 1080,
      aspectRatio: blueprint.metadata?.aspectRatio || "16:9",
    },
  };

  return sanitized;
}
