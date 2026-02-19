export function msToFrames(ms, fps) {
  return Math.round((ms / 1000) * fps);
}

export function isMilliseconds(value, fps) {
  return value > fps * 120;
}

export function normalizeScenes(scenes, fps) {
  if (!scenes || scenes.length === 0) return [];

  return scenes.map((scene) => {
    const fromValue = scene.from || 0;
    const toValue = scene.to || 0;
    const needsConversion = isMilliseconds(toValue, fps);

    return {
      ...scene,
      fromFrame: needsConversion ? msToFrames(fromValue, fps) : fromValue,
      toFrame: needsConversion ? msToFrames(toValue, fps) : toValue,
      fromMs: needsConversion ? fromValue : fromValue * (1000 / fps),
      toMs: needsConversion ? toValue : toValue * (1000 / fps),
    };
  });
}

export function getCurrentSceneAtFrame(scenes, frame) {
  for (const scene of scenes) {
    const from = scene.fromFrame ?? scene.from ?? 0;
    const to = scene.toFrame ?? scene.to ?? 0;
    if (frame >= from && frame < to) return scene;
  }
  return scenes[scenes.length - 1] || null;
}
