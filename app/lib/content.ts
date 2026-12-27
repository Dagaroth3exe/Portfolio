/**
 * All site copy lives here so it can be updated without touching layout code.
 *
 * Every fact below comes from the previous version of the portfolio.
 * Anything that still needs the owner's input is tracked in CONTENT_NOTES.md —
 * nothing on the live site is a placeholder.
 */

export const person = {
  name: "Rishabh Parashar",
  first: "Rishabh",
  last: "Parashar",
  role: "AI Engineer",
  location: "Noida, Uttar Pradesh, India",
  email: "rishabh3501@gmail.com",
  status: "Open to opportunities",
  socials: [
    { label: "GitHub", href: "https://github.com/Dagaroth3exe" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/rishabh-parashar-95440521a/" },
  ],
};

export const hero = {
  kicker: "AI Engineer · LLMs · Voice · Computer vision",
  /** Sector 3 is an easter egg: MV's hunting ground + his race number */
  kickerTag: "Sector 3",
  statement: ["Build AI", "that actually", "ships."],
  /**
   * Shown in the boot intro (rapid stream) and the hero's terminal line.
   * Only things already stated elsewhere on the site — add more real ones here.
   */
  hobbies: [
    "Motorsport",
    "Formula 1",
    "Max Verstappen, Nº 3",
    "Anime",
    "Japan",
    "Evals & benchmarks",
    "Motion design",
    "WebGL toys",
    "Automations",
    "AI agents",
  ],
  sub: "On-premise LLM agents, multilingual voice pipelines, and computer vision — from evaluation sets and benchmarks to QA and production. No cloud escape hatch.",
  /** Short proof points shown under the hero — each one checkable. */
  proof: [
    { label: "Now", value: "AI Intern, DJT" },
    { label: "Focus", value: "LLMs · Voice · Vision" },
    { label: "GitHub", value: "@Dagaroth3exe", href: "https://github.com/Dagaroth3exe" },
  ],
};

/** The through-line: one idea that connects the roles and projects. */
export const thesis = {
  title: "I make AI work where it's hard: on-premise, multilingual, in production.",
  body: [
    "Most of my recent work runs on company hardware, with no cloud AI and no data leaving the network. That means small local models (Qwen via Ollama), tool calling instead of free-form chat, and evaluation sets, fallbacks and load tests so the system holds up when people actually use it.",
    "At DJT that covered language and vision: VaultAI, a voice and text agent for a secure document vault; fine-tuning experiments with model soups; and a support chatbot moved from regex to a hybrid intent + LLM model. I can build the interface too, but the model behind it is where I spend my time.",
  ],
  stats: [
    { value: "3", caption: "AI systems built or improved in one internship: agents, voice, fine-tuning" },
    { value: "3", caption: "languages in my voice pipelines: English, Hindi and Hinglish" },
    { value: "99%", caption: "command accuracy on VaultAI's 99-command evaluation set" },
  ],
};

export const about = {
  title: ["Engineered", "for the", "straights &", "the corners."],
  lede: "I treat every model like a setup sheet: measure it, tune it, shave the latency, go again.",
  body: [
    "My focus is applied AI: LLM agents that call tools, speech pipelines (faster-whisper, IndicConformer, Piper, Kokoro) that work in Hindi and Hinglish as well as English, and computer vision for face recognition. I care about the unglamorous parts that make it usable — evaluation sets, benchmarks, fallbacks, and getting models to run well on the hardware you actually have.",
    "I came to AI through product work. I've built React, Next.js and React Native apps and n8n and Make automations, so I know what the model has to plug into, and I can build that interface myself when it's needed.",
  ],
  interests: [
    {
      label: "Motorsport",
      /** #33 → #1 is an easter egg: Verstappen's number before and after his first championship */
      aside: "#33 → #1",
      text: "Race weekends are where I study systems under pressure — pit stops are the best UX choreography on Earth.",
    },
    {
      label: "Evals",
      text: "If it isn't measured, it isn't better. Every model change I make comes with a benchmark or an eval set.",
    },
    {
      label: "Motion",
      text: "Motion is information. I use it to explain hierarchy and cause-and-effect, not to decorate.",
    },
    {
      label: "Experiments",
      text: "Agents, automations and small WebGL toys — the playground is where new ideas get their first laps.",
    },
  ] as { label: string; aside?: string; text: string }[],
  facts: [
    ["Base", "Noida, IN"],
    ["Focus", "LLMs · Voice · Vision"],
    ["Education", "BCA — BIT Mesra"],
    ["Status", "Open to opportunities"],
  ] as [string, string][],
};

export const toolbox: { group: string; items: string[] }[] = [
  {
    group: "LLMs & Agents",
    items: [
      "Ollama (Qwen3-4B, Qwen 2.5)",
      "Gemini",
      "Tool calling / agents",
      "Hybrid intent + LLM",
      "Prompt engineering",
      "Claude Code",
    ],
  },
  {
    group: "Voice & Vision",
    items: [
      "faster-whisper",
      "AI4Bharat IndicConformer",
      "Piper / Kokoro TTS",
      "Wake-word detection",
      "InsightFace (Antelope v2)",
      "Blur, lighting & multi-face checks",
    ],
  },
  {
    group: "Model R&D & Evals",
    items: [
      "Fine-tuning",
      "Model soups",
      "Eval sets & benchmarks",
      "LLM-graded QA (Gemini + n8n)",
      "Load testing",
      "pytest",
    ],
  },
  {
    group: "Backend & Deployment",
    items: ["Python", "FastAPI", "MongoDB", "Docker", "NVIDIA DGX Spark / GPU", "n8n & Make"],
  },
  { group: "Frontend", items: ["React.js", "Next.js", "React Native", "TypeScript", "Tailwind CSS"] },
];

/** A demo video in /public: mp4 (H.264, short keyframe interval for scrubbing) + optional webm. */
export type ProjectVideo = {
  mp4: string;
  webm?: string;
  poster: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
  /** CSS object-position for cropped previews (grid cards). Default: "center top". */
  cardPosition?: string;
};

/** One screenshot of the running app, 1440×900, in /public. */
export type ProjectScreen = { src: string; label: string; alt: string };

export type Project = {
  slug: string;
  number: string;
  title: string;
  /** Optional gradient on the end of the title, e.g. the "AI" in VaultAI. */
  titleAccent?: { text: string; from: string; to: string };
  subtitle: string;
  year?: string;
  accent: string;
  /** Optional second stop: the accent becomes a gradient from `accent` to this. */
  accentTo?: string;
  /** Domain tag on the card, e.g. "Web app". */
  domain: string;
  /** One-line result, shown after an arrow. */
  outcome: string;
  /** Was → Became: the problem in one line, then what the build turned it into. */
  was: string;
  became: string;
  summary: string;
  challenge: string;
  build: string[];
  features: string[];
  tech: string[];
  /** Public source. Omitted for internal/company work (see `sourceNote`). */
  github?: string;
  sourceNote?: string;
  live?: string;
  /** Flagship project: shown as a wide card first in the grid. */
  featured?: boolean;
  /** Where/when it was built, e.g. an internship. */
  context?: string;
  /** Headline numbers for the case study. */
  metrics?: { value: string; label: string }[];
  /** Demo video: plays in view on the card, scroll-scrubbed on the case study. Takes priority over `image`. */
  video?: ProjectVideo;
  /** Real screenshot (in /public). Used as the card cover and shown in full on the case study. */
  image?: { src: string; alt: string; width: number; height: number; caption?: string };
  /** Every screen of the app, for the case study carousel. The first is the dashboard, used as the title image. */
  screens?: ProjectScreen[];
};

export const projects: Project[] = [
  {
    slug: "f1netuned",
    number: "01",
    title: "8-bit Motorsports",
    subtitle: "A fine-tuned F1 trivia model, behind an 8-bit motorsport site",
    accent: "#E10600",
    domain: "AI · LLM fine-tuning · Web",
    outcome: "a 1.5B model that answers F1 stats precisely instead of guessing",
    was: "A small open-source model with no reliable memory of Formula 1 history, prone to confidently guessing wrong.",
    became:
      "A LoRA-fine-tuned Qwen2.5-1.5B plus a hybrid-retrieval layer, shipped inside a full pixel-art F1 dashboard.",
    summary:
      'A personal research project: fine-tune a small open model on Formula 1 stats with LoRA/QLoRA, pair it with a hybrid BM25 + embedding retrieval layer, and ship the whole thing as "8-bit Motorsports" — a pixel-art site with live standings, driver and team cards, story-driven rivalries and a reaction-time mini-game.',
    challenge:
      "A 1.5B model has no reliable recall of niche F1 stats — who won a specific Grand Prix, a driver's career win count — and fills the gap with a confident wrong answer instead of admitting it doesn't know. The fix had to run on a single consumer GPU, answer fast enough for interactive chat, and be checked against real data rather than judged by eye.",
    build: [
      "Built a compact F1 Q&A dataset from the TracingInsights F1 stats bundle (F1DB, CC BY 4.0): every season's champions, title-holding drivers and constructors, circuits and races since a configurable cutoff year.",
      "Fine-tuned Qwen2.5-1.5B-Instruct with LoRA/QLoRA (4-bit or 8-bit quantisation) through a CLI runner that can mix several datasets into one run or keep training an existing adapter.",
      "A hybrid-retrieval layer (BM25 keyword search plus embedding similarity, merged by reciprocal-rank fusion) feeds numbered facts into the prompt, so answers come from retrieved data instead of the model's memory.",
      "An exact-match evaluation harness runs held-out question/answer pairs through the fine-tuned adapter in batches, reporting accuracy and logging every miss for inspection.",
      'Shipped as "8-bit Motorsports": a FastAPI backend serving live standings, pixel-art driver and constructor cards for every F1 season since 1950, story-mode rivalry pages (Hamilton vs. Verstappen, 2021) and a start-lights reaction-time game.',
      "Deployed to Vercel with a scheduled weekly data refresh; the fine-tuned chat assistant runs locally against a GPU, since Vercel has none to host the model, so the public site serves the dashboard and retrieval search without it.",
    ],
    features: [
      "LoRA / QLoRA fine-tuning",
      "Hybrid BM25 + embedding RAG",
      "Exact-match eval harness",
      "8-bit pixel-art dashboard",
      "Live standings & driver cards",
      "Story-mode rivalries",
      "Start-lights reaction game",
      "Weekly data refresh",
    ],
    tech: [
      "Python",
      "PyTorch",
      "Transformers",
      "PEFT (LoRA / QLoRA)",
      "Qwen2.5-1.5B-Instruct",
      "FastAPI",
      "JavaScript",
      "Docker",
      "Vercel",
    ],
    github: "https://github.com/Dagaroth3exe/F1netuned",
    live: "https://8bit-f1.vercel.app",
    video: {
      mp4: "/work/f1netuned-demo.mp4",
      webm: "/work/f1netuned-demo.webm",
      poster: "/work/f1netuned-demo-poster.webp",
      alt: "Screen recording of 8-bit Motorsports: the pixel-art home dashboard with live standings, the full grid of driver cards, the team page, and the Lights Out reaction-time game.",
      width: 1280,
      height: 800,
      caption: "Live standings, pixel-art driver cards, and a start-lights reaction game.",
    },
    screens: [
      {
        src: "/work/screens/f1netuned-home.webp",
        label: "Dashboard",
        alt: "The 8-bit Motorsports home page: the next race drawn as a pixel-art island circuit, with a driver card and standings below.",
      },
      {
        src: "/work/screens/f1netuned-drivers.webp",
        label: "The grid",
        alt: "Pixel-art cards for every driver on the 2026 grid, with titles, wins and podiums.",
      },
      {
        src: "/work/screens/f1netuned-tracks.webp",
        label: "Tracks & calendar",
        alt: "The season calendar, with the next race and its circuit drawn as an 8-bit island.",
      },
      {
        src: "/work/screens/f1netuned-liveries.webp",
        label: "Liveries",
        alt: "A library of famous car liveries drawn in pixel art.",
      },
    ],
  },
  {
    slug: "leftover-logic",
    featured: true,
    number: "02",
    title: "Leftover Logic",
    subtitle: "AI smart pantry",
    accent: "#FFD21F",
    domain: "AI · Web",
    outcome: "from leftovers to a recipe in a couple of taps",
    was: "Leftovers go to waste because deciding what to cook takes effort.",
    became: "List what's in the fridge, get an AI-generated recipe back.",
    summary: "Tell it what's left in the fridge; it uses an AI API to generate recipes around those ingredients.",
    challenge:
      "Leftovers become waste because figuring out what to cook takes effort. The goal: go from a list of ingredients to a usable recipe in a couple of taps.",
    build: [
      "React and Vite front end with a modular architecture built for complex UI states.",
      "AI API integration that generates recipes from the user's available ingredients.",
      "Context API for state management, with performance and accessibility treated as requirements rather than polish.",
    ],
    features: ["Ingredient input", "AI recipe generation", "Modular UI states", "Accessible by design"],
    tech: ["React", "Vite", "Tailwind CSS", "Context API", "AI API"],
    github: "https://github.com/Dagaroth3exe/Leftover-Logic",
    live: "https://leftover-logic.vercel.app",
    video: {
      mp4: "/work/leftover-demo.mp4",
      webm: "/work/leftover-demo.webm",
      poster: "/work/leftover-demo-poster.webp",
      alt: 'Screen recording of Leftover Logic: the "What\'s left in your fridge?" screen beside three animated kitchen cards for Indian, Italian and Chinese dishes.',
      width: 1600,
      height: 774,
      caption: "Pick what's in the fridge; three kitchens suggest a dish each.",
      cardPosition: "left top",
    },
    screens: [
      {
        src: "/work/screens/leftover-home.webp",
        label: "Home",
        alt: "The home screen asking what's left in your fridge, beside the Indian, Italian and Chinese kitchens.",
      },
      {
        src: "/work/screens/leftover-fridge.webp",
        label: "Fridge door",
        alt: "Eggs, onion, tomato and potato added to the fridge door, ready to cook up three dishes.",
      },
      {
        src: "/work/screens/leftover-cooking.webp",
        label: "Cooking",
        alt: "Ingredients dropping into a pot while the three kitchens work on their dishes.",
      },
      {
        src: "/work/screens/leftover-dishes.webp",
        label: "Three dishes",
        alt: "The results: one Indian, one Italian and one Chinese dish made from the same leftovers.",
      },
      {
        src: "/work/screens/leftover-recipe.webp",
        label: "Recipe",
        alt: "The Aloo Anda Curry recipe with its ingredients and a six-step method.",
      },
    ],
  },
  {
    slug: "opusday",
    number: "03",
    title: "Opusday",
    titleAccent: { text: "day", from: "#176BFF", to: "#22D3EE" },
    subtitle: "Notes, tasks and focus, run by one AI command bar",
    accent: "#176BFF",
    accentTo: "#22D3EE",
    domain: "AI · Web app · PWA",
    outcome: "one typed message becomes a task, a note or a timer action",
    was: "A productivity dashboard (then called Orchestrix) where every note, task or timer start meant picking the right tab and filling in the right form.",
    became:
      "Opusday: the same dashboard rebuilt around a single AI command bar, plus note summaries, push reminders and offline install.",
    summary:
      "A rebuild of an earlier productivity dashboard into Opusday: notes, tasks and a Pomodoro focus timer, run through one AI command bar that reads a plain-language message and decides what to create. A second AI pass summarises notes on request, and a push-notification system sends an end-of-day task summary.",
    challenge:
      "The original version removed friction by putting notes, tasks and a timer in one dashboard, but still made you choose the right panel and fill in the right fields for each one. The harder problem was whether a single message box could replace all three of those small decisions — parsing dates, times and priority out of ordinary language, keeping a note's wording exactly as written, and never inventing a task the person didn't ask for.",
    build: [
      "Rebuilt the app on Next.js 16 and React 19, replacing the original auth with Firebase Authentication (httpOnly session cookies, verified server-side; Google/Apple sign-in forced onto a redirect flow after the popup flow proved unreliable in Safari and in-app browsers) and moving application data to Supabase/Postgres.",
      'Built an AI command bar (Groq\'s gpt-oss-120b) that reads one typed message and returns structured JSON: tasks with due date/time and priority inferred from phrases like "tomorrow" or "in two hours", notes with the original wording preserved verbatim, and timer start/pause/break commands — handling several requests in one message and flagging anything unclear instead of guessing.',
      "Added one-tap AI note summaries: a second Groq call returns a short summary, key points, action items, tags and sentiment, constrained to only what the note itself says.",
      "Built a web-push system (VAPID keys, a service worker) that sends an end-of-day done/pending task summary, pruning dead subscriptions automatically when a push fails.",
      "Shipped as an installable PWA (manifest, icons, iOS splash screens) and deployed to Vercel.",
      'Also built a full 3D "Listening Room": a WebGL turntable (react-three-fiber, GSAP) with crate-to-platter vinyl animation and Spotify-embedded playback, as a focus-break companion. It\'s currently pulled from the live nav pending rework, but stays in the codebase.',
    ],
    features: [
      "AI command bar (tasks/notes/timer from one message)",
      "AI note summaries",
      "Pomodoro focus timer",
      "Push notifications",
      "Firebase + Supabase auth & data",
      "Installable PWA",
      "Google/Apple sign-in",
    ],
    tech: [
      "Next.js",
      "TypeScript",
      "React 19",
      "Firebase Auth",
      "Supabase (Postgres)",
      "Groq (gpt-oss-120b)",
      "Web Push",
      "react-three-fiber",
      "GSAP",
      "Tailwind CSS",
      "shadcn/ui",
    ],
    github: "https://github.com/Dagaroth3exe/Orchestrix",
    live: "https://opusday.vercel.app",
    image: {
      src: "/work/opusday-home.webp",
      alt: "The Opusday dashboard: the AI command bar, Due today/Open tasks/Notes/Unread alerts stat cards, and today's task and this week's calendar.",
      width: 1248,
      height: 715,
      caption:
        "Type a plain-language message into the AI command bar — it decides whether it's a task, a note or a timer.",
    },
    screens: [
      {
        src: "/work/screens/opusday-home.webp",
        label: "Dashboard",
        alt: "The Opusday dashboard: the AI command bar, four stat cards, today's tasks and the week ahead.",
      },
      {
        src: "/work/screens/opusday-notes.webp",
        label: "Notes",
        alt: "The notes list beside an open note, with the AI Summarize button.",
      },
      {
        src: "/work/screens/opusday-tasks.webp",
        label: "Tasks",
        alt: "The task list grouped by status and filterable by priority, beside an open task.",
      },
      {
        src: "/work/screens/opusday-focus.webp",
        label: "Focus",
        alt: "The focus timer set to 25 minutes, with session and break lengths.",
      },
      {
        src: "/work/screens/opusday-alerts.webp",
        label: "Alerts",
        alt: "Alerts for tasks due today, a finished focus session and the daily summary.",
      },
    ],
  },
];

export type ArchiveProject = { title: string; context: string; outcome: string; description: string; tech: string[] };
export type ArchiveCompany = { company: string; projects: ArchiveProject[] };

/** Smaller, internal company work — one line to place it, then the full write-up on demand. */
export const projectArchive: ArchiveCompany[] = [
  {
    company: "DJT Corporations & Investments",
    projects: [
      {
        title: "VaultAI",
        context: "Internship project · DJT Corporations & Investments · Oct 2026",
        outcome: "say it in English, Hindi or Hinglish, and the vault does it",
        description:
          'A voice and text assistant inside the company\'s OTP-protected document vault. Employees type or speak a command in English, Hindi or Hinglish, and it finds, moves, renames, shares or deletes files, all under their own permissions and running fully on company hardware. An agent on a local LLM (Qwen3-4B via Ollama) with tool calling turns everyday language into vault actions, with every action going through the vault\'s own API as the logged-in user so existing permissions and the audit trail apply unchanged. Confirmation cards show exactly what will change before anything does, and it handles multi-step commands, bulk moves and follow-ups ("share it with Priya") with fuzzy matching so typos still work. Voice runs on faster-whisper speech-to-text tuned against a benchmark I wrote (name accuracy 72% → 93%), Piper and Kokoro text-to-speech, and a "Hey Vault" wake word processed on our own server. Built to fail safely with time limits, retries, circuit breakers and fallbacks, backed by 574 automated tests including 33 failure drills, and deployed with Docker to QA with the LLM on a shared NVIDIA DGX Spark.',
        tech: [
          "Python",
          "FastAPI",
          "Ollama (Qwen3-4B)",
          "faster-whisper",
          "Piper / Kokoro TTS",
          "MongoDB",
          "Docker",
          "NVIDIA DGX Spark",
          "pytest",
        ],
      },
      {
        title: "Customer Support Chatbot",
        context: "Internship project · DJT Corporations & Investments · 2026",
        outcome:
          "refunds, cancellations and returns resolved end-to-end — with policy, not the LLM, deciding every money move",
        description:
          "An autonomous customer-support agent for an e-commerce/quick-commerce brand that resolves refunds, cancellations, returns and order queries end-to-end. A LangGraph state machine routes every turn through input guardrails (prompt-injection flags, PII redaction) and intent classification (a fast regex classifier first, LLM fallback only when unsure), then on to a safety, action, self-serve or wizard path. The LLM only proposes an action — a deterministic policy engine, not the LLM, adjudicates every money-moving decision on a DENY → HUMAN_REVIEW → NEEDS_VERIFICATION → AUTO_APPROVE ladder, with hard caps on refund amounts, eligibility windows, photo-proof requirements, and safety-intent overrides that always go to a human regardless of what the LLM proposes. A transparent risk/fraud scorer weighs RFM-style loyalty signals against fraud-linkage signals (shared addresses or payment instruments, repeated claims on the same SKU), with hard floors so loyalty can't fully mask abuse. Every human-review verdict auto-creates a pre-filled ticket, and every decision, turn and CSAT score is written to an audit trail independent of whether LLM tracing is enabled. A second, simpler read-only Shop Assistant pipeline handles product Q&A without touching the policy gate at all. Built channel-agnostic (WhatsApp, web, email and voice-style input normalised into one agent core), with an admin panel for live conversation viewing and a KPI engine for containment rate, escalation rate and autonomous-refund value.",
        tech: [
          "Python",
          "FastAPI",
          "WebSockets",
          "LangChain / LangGraph",
          "Claude / Gemini / self-hosted vLLM",
          "MongoDB",
          "Postgres",
          "Redis",
          "Docker",
        ],
      },
      {
        title: "Microfinance Chatbot",
        context: "Internship project · DJT Corporations & Investments · Sep–Oct 2026",
        outcome: "loan and EMI answers in everyday Hindi, from live records",
        description:
          "A self-service help backend for the company's Android microfinance app. Rural, mostly less-literate borrowers ask in Hindi or English about applying, paying EMIs, or their own loan, and get answers from real records through read-only, session-checked access. General questions (how to apply, who your field officer is, how to pay an EMI) live in MongoDB, written in everyday spoken Hindi (लोन, EMI, ब्रांच) as well as English. Personal answers (loan status, next EMI, recent payments) come from the real loan and collection records, with the customer identified only through the finance app's login session, checked read-only for being live, customer-type and unexpired. A QuerySense beta behind a Labs switch let borrowers record a voice question, transcribed with AI4Bharat IndicConformer, with an editable transcript and English translation shown before it's stored for developers to answer. Built into the company's FastAPI service layout with Docker, a health check, security headers, a request-size limit, a non-root container user and an audit log of every account lookup, and deployed to QA and production with the Android, backend and server teams.",
        tech: ["Python", "FastAPI", "MongoDB", "AI4Bharat IndicConformer", "Ollama (Qwen 2.5)", "Docker"],
      },
      {
        title: "Face Attendance System",
        context: "Internship project · DJT Corporations & Investments · 2026",
        outcome: "better face checks before anyone is marked present",
        description:
          "A face-recognition attendance system planned for the company's microfinance app. Attendance photos are taken on phones, often in poor light, with motion blur or other people in frame, so the system had to reject bad captures and pick the right face before attempting recognition. I added lighting validation and blur detection to reject poorly lit or blurry captures before recognition runs, multiple-face detection plus a primary-face tracker that reliably selects the right face when more than one person is in frame, and moved recognition from InsightFace's default Buffalo v1 model pack to its Antelope v2 pack for better accuracy. Tested and maintained locally with GPU acceleration in the QA environment.",
        tech: ["Python", "InsightFace (Buffalo v1 → Antelope v2)", "Computer vision", "GPU"],
      },
      {
        title: "Model Soups Research",
        context: "Internship project · DJT Corporations & Investments · 2026",
        outcome: "weight-averaged fine-tunes matched the best single run, with no extra inference cost",
        description:
          'Research into "model soups" — averaging the weights of several independently fine-tuned variants of an open-source LLM into one model, instead of ensembling or picking a single checkpoint at inference time. Fine-tuned the same base model under multiple configurations (learning rate, data mix and seed), then built uniform and greedy soups from the resulting checkpoints. Evaluated every individual fine-tune against its souped variants on a shared benchmark set, comparing accuracy, answer consistency across prompts and inference cost, to see whether souping could match or beat the best individual fine-tune without the latency or memory overhead of serving multiple models. The results shaped which fine-tuning configurations were worth souping for later local-deployment use cases.',
        tech: ["Python", "Ollama", "Fine-tuning", "Model soups", "Evaluation harness"],
      },
    ],
  },
];

export type Stint = {
  company: string;
  role: string;
  type: string;
  period: string;
  start: string;
  summary: string;
  highlights: string[];
  stack: string[];
  /** Technologies explored / researched (shown separately from the main stack). */
  explored?: string[];
  /** Slug of a related case study to link to. */
  caseStudy?: string;
};

export const experience: Stint[] = [
  {
    company: "DJT Corporations & Investments",
    role: "AI Intern",
    type: "Internship",
    period: "Sep 2026 — Oct 2026",
    start: "2026",
    summary:
      "Built on-premise AI across language, voice and vision, from research prototypes to QA and production deployments on company hardware.",
    highlights: [
      "VaultAI: a voice and text agent for a secure document vault, on a local Qwen3-4B with tool calling. 99% command accuracy on a 99-command eval set; deployed to QA",
      "Model soups R&D: fine-tuned an open-source model under several configurations to build souped variants for local use cases",
      "Support chatbot: moved an e-commerce bot from intent/regex to a hybrid intent + LLM model, with an n8n QA loop where Gemini grades responses",
    ],
    stack: [
      "Python",
      "FastAPI",
      "MongoDB",
      "Docker",
      "Ollama (Qwen3-4B, Qwen 2.5)",
      "Gemini",
      "faster-whisper",
      "IndicConformer",
      "Piper / Kokoro TTS",
      "n8n",
      "NVIDIA DGX Spark",
    ],
    explored: ["LLM fine-tuning", "Model soups", "Indic speech models"],
  },
  {
    company: "First Feather",
    role: "Full Stack App Developer",
    type: "Freelance",
    period: "Jun 2025 — Aug 2025",
    start: "2025",
    summary:
      "Built a cross-platform React Native application for tree-planting initiatives, with real-time sync on Firebase and a reusable component library for consistent behaviour on Android and iOS.",
    highlights: [
      "Implemented user auth, live event discovery and Tree Buddy matching",
      "Engineered gamified leaderboards, a reward system and NGO dashboards",
      "Kept performance consistent across Android and iOS",
    ],
    stack: ["React Native", "Firebase", "TypeScript"],
  },
  {
    company: "Blurock Ionic",
    role: "GenAI Research & Web Developer",
    type: "Internship",
    period: "May 2024 — Jan 2025",
    start: "2024",
    summary:
      "Designed and built a responsive Order Management System UI from Figma wireframes, and used generative AI tools to accelerate UX research and validate design decisions.",
    highlights: [
      "Built the OMS interface in React, Tailwind CSS and TypeScript",
      "Integrated REST APIs and managed complex application state",
      "Used GenAI tools to surface usability issues early in the process",
    ],
    stack: ["React", "TypeScript", "Tailwind CSS", "REST APIs", "GenAI"],
  },
];

export const education = {
  degree: "Bachelor of Computer Applications",
  school: "BIT Mesra, Noida Campus",
  period: "Aug 2023 — May 2026",
};

/** Plain-language answers — the details a recruiter or client usually asks first. */
export const faq: { q: string; a: string }[] = [
  {
    q: "What do you actually do?",
    a: "I'm an AI engineer. I build LLM agents that call tools and voice assistants that work in Hindi, Hinglish and English, and I run them on-premise with evals and fallbacks so they hold up in production. I can build the interface too when a project needs it.",
  },
  {
    q: "What have you been working on most recently?",
    a: "An AI internship at DJT Corporations & Investments. The biggest piece was VaultAI, a voice and text agent for the company's secure document vault. I also ran fine-tuning experiments with model soups, and moved a support chatbot to a hybrid intent + LLM model.",
  },
  {
    q: "Which models have you worked with?",
    a: "Qwen3-4B and Qwen 2.5 through Ollama for local LLMs, and Gemini for grading chatbot responses. For speech: faster-whisper and AI4Bharat IndicConformer for speech-to-text, and Piper and Kokoro for text-to-speech. I also fine-tuned an open-source model to build souped variants.",
  },
  {
    q: "What's a model soup?",
    a: "A way to combine several fine-tuned versions of the same model by averaging their weights, instead of picking just one. I fine-tuned an open-source model under different settings, built souped variants, and analysed how they behaved on specific local use cases.",
  },
  {
    q: "How do you know your AI actually works?",
    a: "I measure it. VaultAI has a 99-command eval set (96% → 99%) and a speech benchmark (name accuracy 72% → 93%), plus 574 automated tests and a load test. For a support chatbot, I built an n8n workflow that sends it common and unusual queries and has Gemini grade every answer.",
  },
  {
    q: "Where have you worked before?",
    a: "As a freelance full-stack app developer for First Feather, building a React Native app on Firebase. Before that, a GenAI research and web developer internship at Blurock Ionic, building an order-management UI and using generative AI to test UX decisions early.",
  },
  {
    q: "Where are you based, and what did you study?",
    a: "Noida, Uttar Pradesh, India. I completed a Bachelor of Computer Applications at BIT Mesra's Noida campus in May 2026.",
  },
  {
    q: "What kind of work are you looking for?",
    a: "AI engineering roles, full-time or freelance: LLM agents, voice and speech, computer vision, or bringing AI into an existing product, especially on-premise or in Indian languages.",
  },
];

export const contact = {
  headline: ["Got work", "AI should", "be doing?"],
  text: "Teams with documents, customers or workflows that AI could handle, especially on-premise or in Indian languages: I'm open to AI engineering roles, freelance builds and collaborations.",
  takeOn: [
    "LLM agents & assistants with tool calling",
    "Voice AI in English, Hindi & Hinglish",
    "Computer vision & on-premise model deployment",
  ],
  howItStarts:
    "An email with what you're building and what's slowing it down. No forms, no rate card. I'll reply with questions, then a plan.",
};

/* =========================================================
   HOME PAGE: the graph-paper layout.
   Short versions of the copy above, written for that page.
   ========================================================= */

/** The form at the top of the sheet. */
export const sheetFields: [string, string][] = [
  ["name", `"${person.name}"`],
  ["roll_no", "3"],
  ["subject", '"AI Engineering"'],
  ["lab", '"Noida, IN"'],
];

export const scaleNote = ["x: 1 cm = 1 idea", "y: 1 cm = 1 chai"];

export const aim = {
  title: "Build AI that actually ships.",
  text: "On-premise LLM agents, multilingual voice pipelines and computer vision, from evaluation sets and benchmarks to QA and production.",
  caption: "Gradient descent, live. It sometimes gets stuck in the wrong valley. Same.",
};

/** One turn of the lap each. `figure` picks the drawing in lib/sketch/lap.ts; no `built` means purely off the clock. */
export const interests = [
  {
    figure: "race",
    label: "Motorsport",
    text: "Race weekends are where I study systems under pressure.",
    built: "8-bit Motorsports: a fine-tuned F1 model inside a pixel-art site.",
  },
  {
    figure: "engine",
    label: "Cars & engines",
    text: "Suck, squeeze, bang, blow. Eight cylinders, firing order 1-8-4-3-6-5-7-2.",
    link: { href: "/engine", label: "Play with the engine" },
  },
  { figure: "japan", label: "Japan", text: "Torii gates, mountains and the tide." },
  {
    figure: "evals",
    label: "Evals",
    text: "If it isn’t measured, it isn’t better.",
    built: "VaultAI: 96% to 99% on a 99-command eval set.",
  },
  {
    figure: "motion",
    label: "Motion design",
    text: "Motion is information.",
    built: "Listening Room: a turntable animation built for Opusday.",
  },
  {
    figure: "torus",
    label: "WebGL toys",
    text: "Small useless 3D things.",
    built: "Listening Room: a full 3D turntable built for Opusday.",
  },
  {
    figure: "automations",
    label: "Automations",
    text: "The boring part should run itself.",
    built: "Support chatbot: an n8n loop where Gemini grades the answers.",
  },
  {
    figure: "agent",
    label: "AI agents",
    text: "Think, call a tool, check, repeat.",
    built: "VaultAI: finds, moves and shares files by voice or text.",
  },
] as const satisfies {
  figure: string;
  label: string;
  text: string;
  built?: string;
  link?: { href: string; label: string };
}[];

/** The V8 page at /engine. Strokes run in the order they are taught, starting with intake. */
export const engineLab = {
  title: "Play with a V8 engine",
  intro:
    "Drag to look round it. Rev it, slow it down or pull it apart. It turns slower than the r/min says, or it would be a blur.",
  sound: "Real Mustang V8s, recorded by VacekH (GT500) and lmbubec (idle).",
  strokes: [
    { name: "Intake.", text: "Sucks in air and fuel.", color: "#8ce0a8" },
    { name: "Compression.", text: "Valves shut, squeeze.", color: "#5fbf80" },
    { name: "Power.", text: "Spark, bang, driven down.", color: "#ee6b3a" },
    { name: "Exhaust.", text: "Pushes the smoke out.", color: "#b39a8f" },
  ],
};

/** Home-page versions of `projects`, keyed by slug. */
export const experiments: Record<string, { subtitle: string; before: string; after: string; tech: string }> = {
  f1netuned: {
    subtitle: "A fine-tuned F1 trivia model behind a pixel-art site",
    before: "a 1.5B model that guessed F1 history, confidently and wrongly.",
    after:
      "LoRA fine-tuning plus hybrid retrieval, so answers come from data. Live standings and a start-lights game on top.",
    tech: "Qwen2.5-1.5B, LoRA / QLoRA, FastAPI, Docker",
  },
  "leftover-logic": {
    subtitle: "An AI smart pantry",
    before: "leftovers go to waste because deciding what to cook takes effort.",
    after: "stick what you have on the fridge door, and three kitchens suggest a dish each.",
    tech: "React, Vite, Tailwind CSS, AI API",
  },
  opusday: {
    subtitle: "Notes, tasks and focus, run by one AI command bar",
    before: "every note, task and timer needed its own tab and its own form.",
    after: "one typed message becomes a task, a note or a timer, and anything unclear gets flagged instead of guessed.",
    tech: "Next.js, React 19, Supabase, Firebase Auth, Groq",
  },
};

/** Home-page versions of `projectArchive`. `figure` picks the hover animation in lib/sketch/archive.ts. */
export const archive = {
  intro: "Internal work from my internship at DJT Corporations & Investments, 2026. Open a project to see it work.",
  items: [
    {
      figure: "vault",
      title: "VaultAI",
      text: "Say it in English, Hindi or Hinglish, and the vault does it. 99% command accuracy on a 99-command eval set.",
      tech: "Qwen3-4B via Ollama, faster-whisper, Piper / Kokoro, FastAPI, DGX Spark",
      alt: "A spoken command becomes a tool call, a confirmation card, then a file leaving a vault",
    },
    {
      figure: "support",
      title: "Customer support chatbot",
      text: "Refunds, cancellations and returns resolved end to end. Policy, not the LLM, decides every money move.",
      tech: "LangGraph, FastAPI, MongoDB, Postgres, Redis, Docker",
      alt: "A customer message goes from an LLM to a policy gate, which routes it to deny, human, verify or approve",
    },
    {
      figure: "loan",
      title: "Microfinance chatbot",
      text: "Loan and EMI answers in everyday Hindi, from live records.",
      tech: "IndicConformer, Qwen 2.5, FastAPI, MongoDB, Docker",
      alt: "A Hindi question on a phone is checked against the login session, looked up in records and answered",
    },
    {
      figure: "face",
      title: "Face attendance",
      text: "Bad light, blur and extra faces are caught before anyone is marked present.",
      tech: "InsightFace (Antelope v2), Python, GPU",
      alt: "A camera frame is checked for light and blur, then the main face is picked and marked present",
    },
    {
      figure: "soup",
      title: "Model soups",
      text: "Weight-averaged fine-tunes matched the best single run, with no extra inference cost.",
      tech: "Fine-tuning, Ollama, evaluation harness",
      alt: "Three fine-tuned models drop into a pot, are averaged and come out as one",
    },
  ],
} as const;

/** Drawn to scale: `from` and `to` are inclusive months. Newest first. */
export const timeline = {
  from: "2023-08",
  to: "2026-12",
  items: [
    {
      title: "AI Intern",
      meta: "DJT Corporations & Investments, Sep to Oct 2026",
      text: "On-premise AI across language, voice and vision, from prototype to QA and production.",
      from: "2026-09",
      to: "2026-10",
      fill: "#e2685b",
    },
    {
      title: "Full Stack App Developer",
      meta: "First Feather, freelance, Jun to Aug 2025",
      text: "A React Native app for tree planting, with live events and leaderboards.",
      from: "2025-06",
      to: "2025-08",
      fill: "#a9ddb2",
    },
    {
      title: "GenAI Research and Web Developer",
      meta: "Blurock Ionic, May 2024 to Jan 2025",
      text: "Built an order management UI, and used GenAI to catch usability issues early.",
      from: "2024-05",
      to: "2025-01",
      fill: "#7cc795",
    },
    {
      title: "BCA, BIT Mesra (Noida campus)",
      meta: "Aug 2023 to May 2026",
      from: "2023-08",
      to: "2026-05",
      fill: "#1c7a43",
    },
  ] as { title: string; meta: string; text?: string; from: string; to: string; fill: string }[],
};

export const apparatus: { group: string; items: string[] }[] = [
  {
    group: "LLMs and agents",
    items: [
      "Ollama (Qwen3-4B, Qwen 2.5)",
      "Gemini",
      "Tool calling",
      "Hybrid intent + LLM",
      "Prompt engineering",
      "Claude Code",
    ],
  },
  {
    group: "Voice and vision",
    items: ["faster-whisper", "AI4Bharat IndicConformer", "Piper / Kokoro TTS", "Wake-word detection", "InsightFace"],
  },
  {
    group: "Model R&D",
    items: ["Fine-tuning", "Model soups", "Eval sets and benchmarks", "LLM-graded QA", "Load testing, pytest"],
  },
  { group: "Backend", items: ["Python", "FastAPI", "MongoDB", "Docker", "NVIDIA DGX Spark", "n8n and Make"] },
  { group: "Frontend", items: ["React.js", "Next.js", "React Native", "TypeScript", "Tailwind CSS"] },
];

export const precautions = [
  "If it isn’t measured, it isn’t better. Every model change ships with a benchmark.",
  "The LLM proposes. Policy decides. Nothing touches money unsupervised.",
  "Keep fallbacks, retries and time limits within reach at all times.",
  "Avoid parallax error. Read this page with your eye normal to the screen.",
];

export const viva: { q: string; a: string }[] = [
  {
    q: "What do you actually do?",
    a: "I build LLM agents that call tools and voice assistants that work in Hindi, Hinglish and English, and run them on-premise with evals and fallbacks so they hold up in production.",
  },
  {
    q: "What’s a model soup?",
    a: "Several fine-tuned versions of the same model, combined by averaging their weights instead of picking just one.",
  },
  {
    q: "How do you know your AI works?",
    a: "I measure it. VaultAI has a 99-command eval set, a speech benchmark, 574 automated tests and a load test.",
  },
  {
    q: "What are you looking for?",
    a: "AI engineering roles, full-time or freelance: agents, voice, vision, or bringing AI into a product you already have.",
  },
];

export const closing = {
  title: "Got work AI should be doing?",
  text: "Send an email with what you’re building and what’s slowing it down. No forms, no rate card. I’ll reply with questions, then a plan.",
  photo: {
    src: "/avatar.jpg",
    alt: `${person.name} smiling in round glasses, giving two thumbs up`,
    caption: "Result: positive.",
  },
};
