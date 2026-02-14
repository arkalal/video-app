import fs from "fs";
import path from "path";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

export function ensureUploadDir(projectId) {
  const dir = path.join(UPLOAD_DIR, projectId);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

export function getProjectDir(projectId) {
  return path.join(UPLOAD_DIR, projectId);
}

export function getVideoPath(projectId) {
  return path.join(UPLOAD_DIR, projectId, "recording.webm");
}

export function getEventsPath(projectId) {
  return path.join(UPLOAD_DIR, projectId, "events.json");
}

export function getBlueprintPath(projectId) {
  return path.join(UPLOAD_DIR, projectId, "blueprint.json");
}

export function getRenderedVideoPath(projectId, format = "mp4") {
  return path.join(UPLOAD_DIR, projectId, `output.${format}`);
}

export function saveFile(filePath, data) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(filePath, data);
}

export function readJsonFile(filePath) {
  if (!fs.existsSync(filePath)) return null;
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw);
}

export function fileExists(filePath) {
  return fs.existsSync(filePath);
}
