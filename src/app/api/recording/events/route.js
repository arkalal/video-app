import { NextResponse } from "next/server";
import connectDB from "../../../../../utils/mongodb";
import Project from "../../../../../models/Project";
import Recording from "../../../../../models/Recording";
import {
  ensureUploadDir,
  getEventsPath,
  saveFile,
} from "../../../../../utils/storage";

export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();
    const { projectId, events, resolution, duration } = body;

    if (!projectId || !events) {
      return NextResponse.json(
        { success: false, error: "projectId and events are required" },
        { status: 400 },
      );
    }

    ensureUploadDir(projectId);
    const eventsPath = getEventsPath(projectId);
    saveFile(
      eventsPath,
      JSON.stringify({ projectId, events, resolution, duration }, null, 2),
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
      { upsert: true, new: true },
    );

    const recDuration = duration || 0;
    const recResolution = resolution || { width: 1920, height: 1080 };
    const fps = 30;
    const totalFrames = Math.max(Math.ceil((recDuration / 1000) * fps), 60);

    const defaultBlueprint = {
      scenes: [
        {
          id: "scene-1",
          from: 0,
          to: recDuration,
          action: "focus",
          camera: "static",
          focus: "full-screen",
          caption: "",
          captionPosition: "bottom-center",
          transition: "fade",
          cursor: {
            style: "dot",
            color: "#ffffff",
            showRipple: true,
            showTrail: false,
            spotlightRadius: 150,
            spotlightDim: 0.6,
          },
          perspective: {
            enabled: false,
            rotateX: 0,
            rotateY: 0,
            scale: 1,
          },
        },
      ],
      globalStyle: {
        preset: "clean-saas",
        blurBackground: true,
        cornerRadius: 24,
        shadow: "soft",
        font: "Geist",
        cursorStyle: "dot",
        cursorColor: "#ffffff",
        background: {
          type: "gradient",
          colors: ["#0a0a0a", "#1a1a2e"],
          direction: "135deg",
          noise: false,
          noiseOpacity: 0.04,
        },
        frame: {
          cornerRadius: 24,
          shadow: "soft",
          border: "none",
          deviceType: "none",
        },
        cursor: {
          style: "dot",
          color: "#ffffff",
          rippleColor: "#ffffff",
          size: 12,
        },
        typography: {
          font: "Geist",
          captionSize: "medium",
          gradientText: false,
        },
      },
      metadata: {
        duration: recDuration,
        fps,
        width: recResolution.width,
        height: recResolution.height,
        aspectRatio: "16:9",
      },
    };

    await Project.findByIdAndUpdate(projectId, {
      status: "recorded",
      "recording.eventsPath": `/uploads/${projectId}/events.json`,
      "recording.duration": recDuration,
      "recording.resolution": recResolution,
      blueprint: defaultBlueprint,
    });

    return NextResponse.json({
      success: true,
      data: recording,
    });
  } catch (error) {
    console.error("POST /api/recording/events error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to save recording events" },
      { status: 500 },
    );
  }
}
