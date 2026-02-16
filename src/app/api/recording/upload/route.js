import { NextResponse } from "next/server";
import { ensureUploadDir, getVideoPath } from "../../../../../utils/storage";
import connectDB from "../../../../../utils/mongodb";
import Project from "../../../../../models/Project";
import fs from "fs";

export async function POST(request) {
  try {
    const formData = await request.formData();
    const projectId = formData.get("projectId");
    const chunk = formData.get("chunk");
    const chunkIndex = formData.get("chunkIndex");
    const isLastChunk = formData.get("isLastChunk") === "true";
    const isFinalBlob = formData.get("isFinalBlob") === "true";

    if (!projectId || !chunk) {
      return NextResponse.json(
        { success: false, error: "projectId and chunk are required" },
        { status: 400 },
      );
    }

    const dir = ensureUploadDir(projectId);
    const buffer = Buffer.from(await chunk.arrayBuffer());

    if (isFinalBlob && isLastChunk) {
      const videoPath = getVideoPath(projectId);
      fs.writeFileSync(videoPath, buffer);

      const oldChunks = fs
        .readdirSync(dir)
        .filter((f) => f.startsWith("chunk_"));
      for (const c of oldChunks) {
        fs.unlinkSync(`${dir}/${c}`);
      }

      await connectDB();
      await Project.findByIdAndUpdate(projectId, {
        "recording.videoPath": `/uploads/${projectId}/recording.webm`,
      });

      return NextResponse.json({
        success: true,
        message: "Recording upload complete",
        videoPath: `/uploads/${projectId}/recording.webm`,
      });
    }

    const chunkPath = `${dir}/chunk_${chunkIndex}`;
    fs.writeFileSync(chunkPath, buffer);

    return NextResponse.json({
      success: true,
      message: `Chunk ${chunkIndex} received`,
    });
  } catch (error) {
    console.error("POST /api/recording/upload error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to upload recording chunk" },
      { status: 500 },
    );
  }
}
