import { NextResponse } from "next/server";
import connectDB from "../../../../utils/mongodb";
import Project from "../../../../models/Project";

export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();
    const { projectId, format = "mp4" } = body;

    if (!projectId) {
      return NextResponse.json(
        { success: false, error: "projectId is required" },
        { status: 400 }
      );
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return NextResponse.json(
        { success: false, error: "Project not found" },
        { status: 404 }
      );
    }

    if (!project.blueprint || !project.blueprint.scenes?.length) {
      return NextResponse.json(
        { success: false, error: "Project has no blueprint. Generate one first." },
        { status: 400 }
      );
    }

    await Project.findByIdAndUpdate(projectId, {
      status: "rendering",
      renderFormat: format,
    });

    // TODO: Phase 8 — Integrate BullMQ + Upstash Redis + @remotion/renderer
    // For now, we update status to simulate the queue
    // In production: queue.add('render', { projectId, format, blueprint: project.blueprint })

    return NextResponse.json({
      success: true,
      message: "Render job queued",
      data: {
        projectId,
        format,
        status: "rendering",
      },
    });
  } catch (error) {
    console.error("POST /api/render error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to queue render job" },
      { status: 500 }
    );
  }
}
