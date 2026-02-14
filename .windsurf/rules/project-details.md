---
trigger: always_on
---

Your SaaS Positioning (crystal clear)

“Record your product once. We turn it into a launch-ready motion demo automatically.”

Not:

“Upload any screen video and we’ll make it cinematic.”

This difference decides success.

High-Level System Architecture
Browser Screen Recorder (yours)
↓
Structured Recording Data (video + metadata)
↓
AI Planner (Gemini / Claude)
↓
Motion Blueprint (JSON)
↓
Remotion Renderer
↓
Launch-ready MP4 / WebM

Core Feature Flow (Step-by-Step)

1️⃣ User starts a new project

UI
• “Create new demo”
• Choose format:
• Website demo (16:9)
• App demo (9:16)
• Choose style preset:
• Clean SaaS
• Premium blur
• Minimal launch

No creativity yet. Just intent.

⸻

2️⃣ Built-in Screen Recorder (THIS IS KEY)

You can use Remotion Recorder concepts, but you’ll likely implement:
• getDisplayMedia() for screen
• Custom cursor tracking layer
• Event logging

While recording, you capture:
• 🎥 Video stream
• 🖱 Cursor position (x, y per frame)
• 🖱 Click events
• ⌨️ Key events (optional)
• 🧭 Scroll deltas
• ⏱ Timestamps

Important:
You are NOT just recording pixels — you’re recording intent data.

This is what makes the rest possible.

⸻

3️⃣ “Explain this demo” (guided, not free-text)

After recording ends:

Instead of a blank prompt box, show structured questions:
• What is this demo about?
• What should the viewer understand in first 5 seconds?
• Which parts are most important?
• Tone:
• Calm
• Confident
• Energetic

This avoids garbage input and keeps results consistent.

⸻

4️⃣ AI Video Understanding (Planner Layer)

Now AI comes in — NOT to render video, but to plan it.

You send Gemini / Claude:
• Low-FPS preview frames
• Cursor + click timeline
• User explanation
• Screen resolution + aspect ratio

AI outputs a Motion Blueprint JSON, example:
{
"scenes": [
{
"from": 0,
"to": 120,
"action": "intro",
"camera": "slow-zoom-in",
"caption": "All your analytics in one dashboard"
},
{
"from": 120,
"to": 260,
"focus": "cursor-click",
"highlight": "button",
"caption": "Create a campaign in seconds"
}
],
"globalStyle": {
"blurBackground": true,
"cornerRadius": 24,
"shadow": "soft",
"font": "Inter"
}
}
This is the brain of your system.

5️⃣ Deterministic Motion Engine (Remotion)

Now comes the magic — but it’s code-driven, not AI-generated pixels.

In Remotion you:
• Import the raw screen video
• Apply:
• Camera pans
• Zoom curves
• Motion blur
• Rounded masks
• Background gradients
• Caption animations
• Drive everything from the blueprint JSON

This is how you get:
• Smooth tilt
• No jitter
• Clean transitions
• Premium feel

Exactly like your references.

⸻

6️⃣ Preview & regenerate (fast loop)

User sees:
• Real-time low-res preview
• Can tweak:
• Text
• Emphasis
• Speed
• Click Regenerate

No re-recording needed.

⸻

7️⃣ Final Render & Export
• Render via Remotion server
• Queue jobs (BullMQ / Cloud Run / Lambda)
• Export:
• MP4
• WebM
• Social sizes

Important points:
• They record using your recorder
• You control cursor, pacing, and framing
• You restrict styles (presets)

Let’s validate your plan at an architectural level

I’ll map your idea → real system primitives so you can see there’s no hand-waving.

⸻

1️⃣ “We build our own screen recorder”

Technically valid.

You’re not inventing new tech. You’re combining:
• Browser getDisplayMedia
• Pointer tracking overlay
• Event logging
• Remotion-compatible video output

This is standard web + media engineering.

🔒 Key architectural win:
You’re capturing intent, not just pixels.

⸻

2️⃣ “We use Remotion to generate motion graphics”

This is exactly what Remotion is good at.

Remotion excels at:
• Programmatic camera motion
• Masks, blur, shadows
• Consistent typography
• Deterministic output

This is how those After Effects videos are actually structured, just done in code instead of timelines.

So yes — Remotion is the correct rendering engine.

⸻

3️⃣ “Gemini understands the video”

This is where your thinking is correct but nuanced.

What Gemini does well here:
• Understand what screen is being shown
• Understand what action is happening
• Turn raw events into story beats

What it should NOT do:
• Decide exact pixel math
• Animate things itself
• Guess UI semantics without metadata

In your plan, Gemini is a planner, not a renderer — that’s exactly right.

⸻

4️⃣ “Claude writes the Remotion code”

This is optional, but technically valid.

Claude / Opus is good at:
• Generating structured React components
• Following animation DSLs
• Producing consistent code

But architecturally:
• You should have pre-built Remotion compositions
• Claude fills parameters / timelines
• Not free-form video code every time

That keeps things stable and scalable.

⸻

5️⃣ “The video must look perfect every time”

This is the critical constraint — and you’ve already aligned with it.

Perfection comes from:
• Controlled recording
• Limited styles
• Deterministic animation math
• No open-ended creativity

Not from:
• “AI magic”
• Random uploads
• Unlimited customization

Your plan respects this — which is why it’s viable.

⸻

Architecture sanity check (end-to-end)
Frontend
│
├─ Screen Recorder (Web)
│ ├─ Video stream
│ ├─ Cursor data
│ ├─ Click events
│
├─ Guided Explanation UI
│
Backend
│
├─ Video Preprocessor
│ ├─ Frame sampling
│ ├─ Scene segmentation
│
├─ AI Planner (Gemini / Claude)
│ └─ Motion Blueprint (JSON)
│
├─ Motion Engine (Remotion)
│ ├─ Preset compositions
│ └─ Deterministic rendering
│
└─ Render Queue & Export
There is nothing here that depends on speculative tech.
