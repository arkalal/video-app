import { NextResponse } from "next/server";
import connectDB from "../../../../../utils/mongodb";
import Project from "../../../../../models/Project";
import { getRenderedVideoPath, fileExists } from "../../../../../utils/storage";
import fs from "fs";

export async function GET(request, { params }) {
  try {
    await connectDB();
    const { id } = await params;

    const project = await Project.findById(id).lean();
    if (!project) {
      return NextResponse.json(
        { success: false, error: "Project not found" },
        { status: 404 }
      );
    }

    if (project.status !== "rendered" && project.status !== "exported") {
      return NextResponse.json(
        { success: false, error: "Video not yet rendered" },
        { status: 400 }
      );
    }

    const format = project.renderFormat || "mp4";
    const videoPath = getRenderedVideoPath(id, format);

    if (!fileExists(videoPath)) {
      return NextResponse.json(
        { success: false, error: "Rendered video file not found" },
        { status: 404 }
      );
    }

    const fileBuffer = fs.readFileSync(videoPath);
    const mimeType = format === "webm" ? "video/webm" : "video/mp4";

    await Project.findByIdAndUpdate(id, { status: "exported" });

    return new NextResponse(fileBuffer, {
      headers: {
        "Content-Type": mimeType,
        "Content-Disposition": `attachment; filename="${project.name}-demo.${format}"`,
        "Content-Length": fileBuffer.length.toString(),
      },
    });
  } catch (error) {
    console.error("GET /api/export/[id] error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to export video" },
      { status: 500 }
    );
  }
}
