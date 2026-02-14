import { NextResponse } from "next/server";
import { ensureUploadDir, getVideoPath } from "../../../../../utils/storage";
import fs from "fs";

export async function POST(request) {
  try {
    const formData = await request.formData();
    const projectId = formData.get("projectId");
    const chunk = formData.get("chunk");
    const chunkIndex = formData.get("chunkIndex");
    const isLastChunk = formData.get("isLastChunk") === "true";

    if (!projectId || !chunk) {
      return NextResponse.json(
        { success: false, error: "projectId and chunk are required" },
        { status: 400 }
      );
    }

    const dir = ensureUploadDir(projectId);
    const chunkPath = `${dir}/chunk_${chunkIndex}`;
    const buffer = Buffer.from(await chunk.arrayBuffer());
    fs.writeFileSync(chunkPath, buffer);

    if (isLastChunk) {
      const videoPath = getVideoPath(projectId);
      const totalChunks = parseInt(chunkIndex, 10) + 1;
      const writeStream = fs.createWriteStream(videoPath);

      for (let i = 0; i < totalChunks; i++) {
        const cp = `${dir}/chunk_${i}`;
        if (fs.existsSync(cp)) {
          const data = fs.readFileSync(cp);
          writeStream.write(data);
          fs.unlinkSync(cp);
        }
      }

      writeStream.end();

      return NextResponse.json({
        success: true,
        message: "Recording upload complete",
        videoPath: `/uploads/${projectId}/recording.webm`,
      });
    }

    return NextResponse.json({
      success: true,
      message: `Chunk ${chunkIndex} received`,
    });
  } catch (error) {
    console.error("POST /api/recording/upload error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to upload recording chunk" },
      { status: 500 }
    );
  }
}
