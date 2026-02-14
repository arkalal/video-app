/**
 * Frame Extractor Utility
 * Extracts low-FPS preview frames from a video file for AI analysis.
 * Used server-side to send frames to Gemini via OpenRouter.
 */

/**
 * Client-side: Extract frames from a video element using canvas
 * @param {HTMLVideoElement} videoElement - The video element to extract frames from
 * @param {number} intervalMs - Interval between frames in milliseconds (default: 2000ms = 1 frame per 2 seconds)
 * @returns {Promise<Array<{timestamp: number, dataUrl: string}>>} Array of frame objects
 */
export async function extractFramesFromVideo(videoElement, intervalMs = 2000) {
  const frames = [];
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  canvas.width = videoElement.videoWidth;
  canvas.height = videoElement.videoHeight;

  const duration = videoElement.duration * 1000;
  const totalFrames = Math.floor(duration / intervalMs);

  for (let i = 0; i <= totalFrames; i++) {
    const timestamp = i * intervalMs;
    videoElement.currentTime = timestamp / 1000;

    await new Promise((resolve) => {
      videoElement.onseeked = resolve;
    });

    ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.7);

    frames.push({
      timestamp,
      dataUrl,
    });
  }

  return frames;
}

/**
 * Convert a data URL to base64 string (without the prefix)
 * @param {string} dataUrl - The data URL to convert
 * @returns {string} Base64 string
 */
export function dataUrlToBase64(dataUrl) {
  return dataUrl.split(",")[1];
}

/**
 * Prepare frames for AI API call
 * @param {Array<{timestamp: number, dataUrl: string}>} frames - Extracted frames
 * @returns {Array<{timestamp: number, base64: string}>} Frames with base64 data
 */
export function prepareFramesForAI(frames) {
  return frames.map((frame) => ({
    timestamp: frame.timestamp,
    base64: dataUrlToBase64(frame.dataUrl),
  }));
}
