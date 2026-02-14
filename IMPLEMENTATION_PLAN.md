# Video Demo SaaS — Implementation Plan

> **Product:** Record your product once. We turn it into a launch-ready motion demo automatically.

---

## Tech Stack

| Layer            | Technology                                                 |
| ---------------- | ---------------------------------------------------------- |
| **Framework**    | Next.js 16 (App Router) — Full Stack                       |
| **Database**     | MongoDB + Mongoose                                         |
| **AI**           | OpenRouter + Vercel AI SDK (`@openrouter/ai-sdk-provider`) |
| **Video Engine** | Remotion (`@remotion/player` + `@remotion/renderer`)       |
| **Job Queue**    | BullMQ + Upstash Redis                                     |
| **Styling**      | Pure JSX + SCSS Modules, ShadCN UI                         |
| **Animations**   | GSAP, Framer Motion                                        |
| **Icons**        | React Icons                                                |
| **Auth**         | NextAuth v5 (later phase)                                  |
| **Deployment**   | Vercel                                                     |

---

## UI Design Direction

- **Theme:** Apple-inspired black/white monochrome
- **Backgrounds:** `#000`, `#0a0a0a`, `#111`, `#1a1a1a`
- **Text/Accents:** `#fff`, `#f5f5f5`, `#e5e5e5`
- **Cards:** Glassmorphism — `rgba(255,255,255,0.05)` with subtle `1px` borders
- **CTA Accent:** Subtle white glow or soft blue-white
- **Typography:** Geist font family
- **Motion:** GSAP for page/scroll transitions, Framer Motion for micro-interactions

---

## Folder Structure

```
video-app/
├── src/
│   └── app/
│       ├── api/
│       │   ├── projects/              → Project CRUD
│       │   │   └── route.js
│       │   │   └── [id]/route.js
│       │   ├── recording/
│       │   │   ├── upload/route.js    → Chunked video upload
│       │   │   └── events/route.js    → Save cursor/click events
│       │   ├── ai-planner/
│       │   │   └── route.js           → OpenRouter → Gemini → Blueprint
│       │   ├── render/
│       │   │   └── route.js           → Trigger Remotion render jobs
│       │   └── export/
│       │       └── [id]/route.js      → Serve rendered video downloads
│       │
│       ├── dashboard/
│       │   └── page.js                → Project list
│       │
│       ├── project/
│       │   └── [id]/
│       │       ├── page.js            → Project overview / redirect
│       │       ├── record/
│       │       │   └── page.js        → Recording workspace
│       │       ├── explain/
│       │       │   └── page.js        → Guided explanation form
│       │       ├── edit/
│       │       │   └── page.js        → Preview + tweak blueprint
│       │       └── export/
│       │           └── page.js        → Final render + download
│       │
│       ├── layout.js
│       ├── page.js                    → Temp redirect to /dashboard
│       └── globals.scss
│
├── components/
│   ├── recorder/
│   │   ├── ScreenRecorder.js          → Main recorder orchestrator
│   │   ├── CursorOverlay.js           → Transparent cursor tracking layer
│   │   ├── RecordControls.js          → Start/stop/pause controls
│   │   └── RecordingTimer.js          → Duration display
│   │
│   ├── editor/
│   │   ├── RemotionPreview.js         → Embedded Remotion Player
│   │   ├── TimelineEditor.js          → Scene timeline with drag handles
│   │   ├── SceneCard.js               → Individual scene settings
│   │   └── CaptionEditor.js           → Edit caption text per scene
│   │
│   ├── explain/
│   │   ├── ExplanationForm.js         → Structured explanation inputs
│   │   ├── ToneSelector.js            → Calm/Confident/Energetic picker
│   │   └── ImportanceMarker.js        → Timeline marker for key moments
│   │
│   ├── export/
│   │   ├── ExportPanel.js             → Export settings & trigger
│   │   ├── RenderProgress.js          → Real-time render progress bar
│   │   └── DownloadButton.js          → Download rendered video
│   │
│   ├── ui/                            → ShadCN-based components (black/white)
│   │   ├── Button.js
│   │   ├── Modal.js
│   │   ├── Card.js
│   │   ├── Input.js
│   │   ├── Select.js
│   │   ├── RadioGroup.js
│   │   ├── Slider.js
│   │   ├── Progress.js
│   │   └── Toast.js
│   │
│   └── layout/
│       ├── Sidebar.js                 → Project workspace sidebar nav
│       ├── TopBar.js                  → Top navigation bar
│       └── ProjectHeader.js           → Project name + status display
│
├── remotion/
│   ├── compositions/
│   │   ├── CleanSaaS.js              → Clean SaaS style preset
│   │   ├── PremiumBlur.js            → Premium blur style preset
│   │   └── MinimalLaunch.js          → Minimal launch style preset
│   │
│   ├── components/
│   │   ├── AnimatedCursor.js         → Smooth cursor from event data
│   │   ├── ZoomCamera.js             → Camera pan/zoom driver
│   │   ├── CaptionOverlay.js         → Text caption animations
│   │   ├── BackgroundBlur.js         → Blurred background effect
│   │   ├── ScreenFrame.js            → Rounded screen mask + shadow
│   │   └── TransitionEffect.js       → Scene transition animations
│   │
│   └── index.js                       → registerRoot for Remotion Studio
│
├── models/
│   ├── Project.js                     → Project schema
│   ├── Recording.js                   → Recording + events schema
│   └── User.js                        → User schema (for auth later)
│
├── utils/
│   ├── openrouter.js                  → OpenRouter + Vercel AI SDK client
│   ├── mongodb.js                     → Mongoose connection singleton
│   ├── frame-extractor.js             → Extract preview frames from video
│   ├── blueprint-validator.js         → Validate AI blueprint JSON schema
│   ├── storage.js                     → File upload/download helpers
│   └── redis.js                       → Upstash Redis connection for BullMQ
│
├── styles/
│   ├── _variables.scss                → Color, spacing, font variables
│   ├── _mixins.scss                   → Reusable SCSS mixins
│   └── _animations.scss               → Shared keyframe animations
│
├── public/
│   └── uploads/                       → Temp storage for recordings (dev)
│
└── package.json
```

---

## Environment Variables

```env
# MongoDB
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<dbname>

# OpenRouter (AI)
OPENROUTER_API_KEY=sk-or-v1-xxxxxxxxxxxx

# Upstash Redis (Job Queue)
UPSTASH_REDIS_ENDPOINT=<your-endpoint>.upstash.io
UPSTASH_REDIS_PASSWORD=<your-password>

# NextAuth (later phase)
NEXTAUTH_SECRET=<random-secret>
NEXTAUTH_URL=http://localhost:3000
```

---

## Implementation Phases

### Phase 1: Foundation Setup ⬜

> Install packages, create folder structure, MongoDB models, utility files

- [ ] Install all required npm packages
- [ ] Create folder structure (components, models, utils, remotion, styles)
- [ ] Set up MongoDB connection utility (`utils/mongodb.js`)
- [ ] Create Mongoose models (Project, Recording, User)
- [ ] Set up SCSS variables, mixins, global styles (black/white theme)
- [ ] Create base UI components (Button, Modal, Card, Input, etc.)
- [ ] Create layout components (Sidebar, TopBar)

### Phase 2: Screen Recorder + Event Capture ⬜

> The core differentiator — capture video + intent data

- [ ] Build `ScreenRecorder.js` — orchestrates getDisplayMedia + MediaRecorder
- [ ] Build `CursorOverlay.js` — transparent layer tracking mousemove, click, scroll, keydown
- [ ] Build `RecordControls.js` — start/stop/pause UI
- [ ] Build `RecordingTimer.js` — live duration counter
- [ ] Create API: `POST /api/recording/upload` — chunked video upload
- [ ] Create API: `POST /api/recording/events` — save cursor/click event JSON
- [ ] Wire up recording workspace page (`/project/[id]/record`)

### Phase 3: Project CRUD + Dashboard ⬜

> Project management and listing

- [ ] Create API: `GET/POST /api/projects` — list & create projects
- [ ] Create API: `GET/PUT/DELETE /api/projects/[id]` — single project ops
- [ ] Build Dashboard page (`/dashboard`) — project cards grid
- [ ] Build "New Demo" modal with format + style preset selection
- [ ] Build Project overview page (`/project/[id]`)

### Phase 4: Guided Explanation UI ⬜

> Structured input for AI planning

- [ ] Build `ExplanationForm.js` — structured questions
- [ ] Build `ToneSelector.js` — Calm/Confident/Energetic
- [ ] Build `ImportanceMarker.js` — mark key moments on timeline
- [ ] Wire up explain page (`/project/[id]/explain`)
- [ ] Save explanation data to project in MongoDB

### Phase 5: AI Planner Integration ⬜

> OpenRouter + Vercel AI SDK → Gemini → Motion Blueprint

- [ ] Set up OpenRouter client (`utils/openrouter.js`) using `@openrouter/ai-sdk-provider`
- [ ] Build frame extraction utility (`utils/frame-extractor.js`)
- [ ] Create API: `POST /api/ai-planner` — send frames + events + explanation → get blueprint
- [ ] Build blueprint validator (`utils/blueprint-validator.js`)
- [ ] Store blueprint in project document in MongoDB
- [ ] Create "Generate Blueprint" button in UI with loading state

### Phase 6: Remotion Compositions + Preview ⬜

> Deterministic motion engine

- [ ] Set up Remotion in the project (`remotion/index.js`)
- [ ] Build `AnimatedCursor.js` — smooth cursor from event data
- [ ] Build `ZoomCamera.js` — camera pan/zoom driven by blueprint
- [ ] Build `CaptionOverlay.js` — text animations per scene
- [ ] Build `BackgroundBlur.js` — blurred background effect
- [ ] Build `ScreenFrame.js` — rounded mask + shadow
- [ ] Build `TransitionEffect.js` — scene transitions
- [ ] Build 3 composition presets: CleanSaaS, PremiumBlur, MinimalLaunch
- [ ] Embed `@remotion/player` in edit page (`/project/[id]/edit`)
- [ ] Build `RemotionPreview.js` — player wrapper with controls

### Phase 7: Edit/Tweak Loop ⬜

> User refinement without re-recording

- [ ] Build `TimelineEditor.js` — scene timeline with drag handles
- [ ] Build `SceneCard.js` — per-scene settings
- [ ] Build `CaptionEditor.js` — edit text per scene
- [ ] "Regenerate" button — re-sends tweaked data to AI planner
- [ ] Real-time preview updates via Remotion Player prop changes

### Phase 8: Final Render + Export ⬜

> BullMQ + Upstash Redis + Remotion renderer

- [ ] Set up Upstash Redis connection (`utils/redis.js`)
- [ ] Set up BullMQ render queue
- [ ] Create API: `POST /api/render` — queue render job
- [ ] Server-side render using `@remotion/renderer` `renderMedia()`
- [ ] Build `ExportPanel.js` — format/resolution selection
- [ ] Build `RenderProgress.js` — real-time progress bar
- [ ] Build `DownloadButton.js` — download link after render
- [ ] Create API: `GET /api/export/[id]` — serve rendered video
- [ ] Wire up export page (`/project/[id]/export`)

---

## Motion Blueprint JSON Schema

```json
{
  "scenes": [
    {
      "id": "scene_1",
      "from": 0,
      "to": 120,
      "action": "intro | focus | highlight | transition | outro",
      "camera": "static | slow-zoom-in | zoom-to-cursor | pan-left | pan-right | pull-back",
      "focus": "cursor-click | region | full-screen",
      "highlight": "button | input | link | area",
      "caption": "String — what to display as text overlay",
      "captionPosition": "bottom-center | top-left | top-center",
      "transition": "fade | slide-left | slide-up | cut"
    }
  ],
  "globalStyle": {
    "preset": "clean-saas | premium-blur | minimal-launch",
    "blurBackground": true,
    "cornerRadius": 24,
    "shadow": "none | soft | strong",
    "font": "Inter | Geist",
    "cursorStyle": "dot | arrow | ring",
    "cursorColor": "#ffffff"
  },
  "metadata": {
    "duration": 45000,
    "fps": 30,
    "width": 1920,
    "height": 1080,
    "aspectRatio": "16:9"
  }
}
```

---

## Recording Event Data Schema

```json
{
  "projectId": "ObjectId",
  "events": [
    { "type": "move", "x": 450, "y": 320, "t": 1200 },
    { "type": "click", "x": 450, "y": 320, "button": "left", "t": 1250 },
    { "type": "scroll", "deltaX": 0, "deltaY": -120, "t": 2100 },
    { "type": "key", "key": "Enter", "t": 3400 }
  ],
  "resolution": { "width": 1920, "height": 1080 },
  "duration": 45000,
  "recordedAt": "ISO timestamp"
}
```

---

## Current Status

| Phase                             | Status     | Notes                                                                                                  |
| --------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------ |
| Phase 1: Foundation Setup         | ✅ Done    | Utils, models, SCSS theme, UI components, layout components                                            |
| Phase 2: Screen Recorder          | ✅ Done    | ScreenRecorder, RecordControls, RecordingTimer, chunked upload API                                     |
| Phase 3: Project CRUD + Dashboard | ✅ Done    | Full CRUD API, dashboard page with new demo modal                                                      |
| Phase 4: Guided Explanation       | ✅ Done    | ExplanationForm, ToneSelector, ImportanceMarker                                                        |
| Phase 5: AI Planner               | ✅ Done    | OpenRouter + Vercel AI SDK → Gemini → Motion Blueprint JSON                                            |
| Phase 6: Remotion Compositions    | ✅ Done    | CleanSaaS, PremiumBlur, MinimalLaunch + all sub-components                                             |
| Phase 7: Edit/Tweak Loop          | ✅ Done    | RemotionPreview, TimelineEditor, SceneCard, regenerate flow                                            |
| Phase 8: Final Render + Export    | 🟡 Partial | ExportPanel, RenderProgress, DownloadButton done. BullMQ queue placeholder (needs Upstash Redis creds) |
