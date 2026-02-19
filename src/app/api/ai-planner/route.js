import { NextResponse } from "next/server";
import { generateText } from "ai";
import openrouter from "../../../../utils/openrouter";
import connectDB from "../../../../utils/mongodb";
import Project from "../../../../models/Project";
import {
  validateBlueprint,
  sanitizeBlueprint,
} from "../../../../utils/blueprint-validator";

const SYSTEM_PROMPT = `You are a professional video motion planner for premium SaaS product demo videos.
You analyze screen recording frames, cursor/click event data, and user explanations to create a Motion Blueprint JSON.

The blueprint drives a deterministic motion engine (Remotion) that applies:
- Camera pans, zoom curves, and ken burns effects
- Smooth animated cursor with click ripple animations
- Caption text overlays with gradient/glow styles
- Scene transitions (fade, zoom, morph, parallax)
- Gradient backgrounds, blur effects, device frames
- 3D perspective transforms for premium showcase look
- Cursor spotlight effect to focus viewer attention

You must output ONLY valid JSON matching this schema:

{
  "scenes": [
    {
      "id": "scene_1",
      "from": <frame_number_start>,
      "to": <frame_number_end>,
      "action": "intro" | "focus" | "highlight" | "transition" | "outro",
      "camera": "static" | "slow-zoom-in" | "zoom-to-cursor" | "pan-left" | "pan-right" | "pull-back" | "ken-burns" | "smooth-follow",
      "focus": "cursor-click" | "region" | "full-screen",
      "caption": "<text>" OR { "text": "<text>", "style": "default" | "gradient" | "glow" | "minimal", "animation": "fade" | "slide-up" | "typewriter", "position": "bottom-center" | "top-left" | "top-center" | "center" },
      "captionPosition": "bottom-center" | "top-left" | "top-center" | "center",
      "transition": "fade" | "slide-left" | "slide-up" | "slide-down" | "zoom" | "zoom-out" | "morph" | "parallax" | "cut",
      "cursor": {
        "style": "dot" | "ring" | "arrow" | "spotlight",
        "showRipple": true/false,
        "showTrail": false,
        "spotlightRadius": 150,
        "spotlightDim": 0.6
      },
      "perspective": {
        "enabled": false,
        "rotateX": 0,
        "rotateY": 0,
        "scale": 1
      }
    }
  ],
  "globalStyle": {
    "preset": "<will be set from user selection>",
    "blurBackground": true/false,
    "cornerRadius": 24,
    "shadow": "none" | "soft" | "strong" | "glow",
    "font": "Geist",
    "cursorStyle": "dot" | "arrow" | "ring" | "spotlight",
    "cursorColor": "#ffffff",
    "background": {
      "colors": ["#667eea", "#764ba2"],
      "direction": "135deg",
      "noise": true,
      "noiseOpacity": 0.04
    },
    "frame": {
      "cornerRadius": 12,
      "shadow": "strong",
      "border": "none" | "subtle",
      "deviceType": "none" | "browser" | "macbook"
    },
    "cursor": {
      "style": "dot",
      "color": "#ffffff",
      "rippleColor": "#ffffff"
    },
    "typography": {
      "font": "Geist",
      "gradientText": false
    }
  },
  "metadata": {
    "duration": <total_duration_ms>,
    "fps": 30,
    "width": <video_width>,
    "height": <video_height>,
    "aspectRatio": "16:9" | "9:16"
  }
}

Rules:
- Create 3-8 scenes depending on recording length
- First scene should be "intro" with slow-zoom-in or ken-burns camera
- Last scene should be "outro" with pull-back camera
- Focus on cursor clicks as key moments — use "zoom-to-cursor" for important clicks
- Use "spotlight" cursor style for highlight scenes to draw attention
- Use click ripple (showRipple: true) on scenes with important clicks
- Write concise, professional captions (max 10 words each)
- Match the tone specified by the user (calm/confident/energetic)
- For "product-launch" preset: use gradient backgrounds, "browser" deviceType, gradient caption style, zoom/morph transitions
- For "premium-blur" preset: use blur backgrounds, "glow" shadow, ring cursor style
- For "clean-saas" preset: keep it minimal with soft shadows, dot cursor
- For "minimal-launch" preset: no shadows, no background effects, simple dot cursor
- Use varied transitions between scenes (don't repeat the same transition)
- Output ONLY the JSON, no explanation text`;

export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();
    const { projectId, frames, events, explanation, resolution, stylePreset } =
      body;

    if (!projectId) {
      return NextResponse.json(
        { success: false, error: "projectId is required" },
        { status: 400 },
      );
    }

    const userMessage = buildUserMessage(
      frames,
      events,
      explanation,
      resolution,
      stylePreset,
    );

    const contentParts = [];

    if (frames && frames.length > 0) {
      const selectedFrames = frames.slice(0, 10);
      for (const frame of selectedFrames) {
        contentParts.push({
          type: "image",
          image: frame.base64,
          mimeType: "image/jpeg",
        });
      }
    }

    contentParts.push({
      type: "text",
      text: userMessage,
    });

    const { text } = await generateText({
      model: openrouter("google/gemini-2.5-flash"),
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: contentParts,
        },
      ],
      temperature: 0.3,
      maxTokens: 4000,
    });

    let blueprint;
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        blueprint = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("No JSON found in AI response");
      }
    } catch (parseError) {
      console.error("Failed to parse AI response:", parseError);
      return NextResponse.json(
        {
          success: false,
          error: "AI returned invalid JSON",
          rawResponse: text,
        },
        { status: 422 },
      );
    }

    const validation = validateBlueprint(blueprint);
    if (!validation.valid) {
      blueprint = sanitizeBlueprint(blueprint);
      if (!blueprint) {
        return NextResponse.json(
          {
            success: false,
            error: "Blueprint validation failed",
            validationErrors: validation.errors,
          },
          { status: 422 },
        );
      }
    }

    await Project.findByIdAndUpdate(projectId, {
      blueprint,
      status: "planned",
    });

    return NextResponse.json({ success: true, data: blueprint });
  } catch (error) {
    console.error("POST /api/ai-planner error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate motion blueprint" },
      { status: 500 },
    );
  }
}

function buildUserMessage(
  frames,
  events,
  explanation,
  resolution,
  stylePreset,
) {
  let message =
    "Analyze this screen recording and create a Motion Blueprint.\n\n";

  if (resolution) {
    message += `Screen Resolution: ${resolution.width}x${resolution.height}\n`;
  }

  if (stylePreset) {
    message += `Style Preset: ${stylePreset}\n`;
  }

  if (explanation) {
    message += `\nUser Explanation:\n`;
    if (explanation.about) message += `- About: ${explanation.about}\n`;
    if (explanation.firstFiveSeconds)
      message += `- First 5 seconds hook: ${explanation.firstFiveSeconds}\n`;
    if (explanation.tone) message += `- Tone: ${explanation.tone}\n`;
    if (explanation.importantParts && explanation.importantParts.length > 0) {
      message += `- Important moments: ${explanation.importantParts.map((p) => `${p.label} at ${p.timestamp}ms`).join(", ")}\n`;
    }
  }

  if (events && events.length > 0) {
    const clicks = events.filter((e) => e.type === "click");
    const scrolls = events.filter((e) => e.type === "scroll");
    const keys = events.filter((e) => e.type === "key");
    const duration = events[events.length - 1]?.t || 0;

    message += `\nEvent Summary:\n`;
    message += `- Total events: ${events.length}\n`;
    message += `- Clicks: ${clicks.length}\n`;
    message += `- Scrolls: ${scrolls.length}\n`;
    message += `- Key presses: ${keys.length}\n`;
    message += `- Duration: ${duration}ms (${(duration / 1000).toFixed(1)}s)\n`;

    if (clicks.length > 0) {
      message += `\nClick Timeline:\n`;
      clicks.forEach((c, i) => {
        message += `  ${i + 1}. Click at (${c.x}, ${c.y}) at ${c.t}ms (${(c.t / 1000).toFixed(1)}s)\n`;
      });
    }

    if (scrolls.length > 0) {
      message += `\nScroll Events: ${scrolls.length} total\n`;
    }
  }

  if (frames && frames.length > 0) {
    message += `\n${frames.length} preview frames are attached showing key moments of the recording.\n`;
  }

  message +=
    "\nGenerate a Motion Blueprint JSON based on this data. Output ONLY the JSON.";

  return message;
}
