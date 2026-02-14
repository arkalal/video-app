import { NextResponse } from "next/server";
import connectDB from "../../../../../utils/mongodb";
import Project from "../../../../../models/Project";
import Recording from "../../../../../models/Recording";
import { ensureUploadDir, getEventsPath, saveFile } from "../../../../../utils/storage";

export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();
    const { projectId, events, resolution, duration } = body;

    if (!projectId || !events) {
      return NextResponse.json(
        { success: false, error: "projectId and events are required" },
        { status: 400 }
      );
    }

    ensureUploadDir(projectId);
    const eventsPath = getEventsPath(projectId);
    saveFile(
      eventsPath,
      JSON.stringify({ projectId, events, resolution, duration }, null, 2)
    );

    const recording = await Recording.findOneAndUpdate(
      { projectId },
      {
        projectId,
        events,
        resolution: resolution || { width: 1920, height: 1080 },
        duration: duration || 0,
        isComplete: true,
      },
      { upsert: true, new: true }
    );

    await Project.findByIdAndUpdate(projectId, {
      status: "recorded",
      "recording.eventsPath": `/uploads/${projectId}/events.json`,
      "recording.duration": duration || 0,
      "recording.resolution": resolution || { width: 1920, height: 1080 },
    });

    return NextResponse.json({
      success: true,
      data: recording,
    });
  } catch (error) {
    console.error("POST /api/recording/events error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to save recording events" },
      { status: 500 }
    );
  }
}
