import { NextResponse } from "next/server";
import connectDB from "../../../../utils/mongodb";
import Project from "../../../../models/Project";

export async function GET() {
  try {
    await connectDB();
    const projects = await Project.find({})
      .sort({ createdAt: -1 })
      .select("-blueprint -recording.eventsPath")
      .lean();

    return NextResponse.json({ success: true, data: projects });
  } catch (error) {
    console.error("GET /api/projects error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch projects" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();

    const { name, format, stylePreset } = body;

    if (!name || !name.trim()) {
      return NextResponse.json(
        { success: false, error: "Project name is required" },
        { status: 400 }
      );
    }

    const project = await Project.create({
      name: name.trim(),
      format: format || "16:9",
      stylePreset: stylePreset || "clean-saas",
      status: "created",
    });

    return NextResponse.json({ success: true, data: project }, { status: 201 });
  } catch (error) {
    console.error("POST /api/projects error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create project" },
      { status: 500 }
    );
  }
}
