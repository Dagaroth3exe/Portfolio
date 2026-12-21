import type { ReactNode } from "react";

/**
 * Small hairline flow diagrams for archive projects that have no real
 * screenshot. Same monochrome, line-art language as ProjectCover's
 * generated art: thin strokes, no fill, mono labels — with a soft glow,
 * numbered steps and emphasised start/end nodes for a bit of polish.
 */

const STROKE = "rgba(245,247,250,0.6)";
const STROKE_DIM = "rgba(245,247,250,0.32)";
const TEXT = "rgba(245,247,250,0.88)";
const TEXT_DIM = "rgba(245,247,250,0.52)";

/** Roughly how wide a monospace glyph is relative to its font-size. */
const CHAR_W = 0.62;
const BASE_FONT = 9.5;
const MIN_FONT = 6.5;
const PAD = 10;

type BoxProps = { x: number; y: number; w: number; h: number; label: string; dashed?: boolean; terminal?: boolean; step?: number };

function Box({ x, y, w, h, label, dashed = false, terminal = false, step }: BoxProps) {
  const lines = label.split("\n");
  const maxChars = Math.max(...lines.map((l) => l.length));
  const available = w - PAD;
  const needed = maxChars * CHAR_W * BASE_FONT;
  const fontSize = needed > available ? Math.max(MIN_FONT, available / (maxChars * CHAR_W)) : BASE_FONT;
  const lh = fontSize * 1.35;
  const startY = y + h / 2 - ((lines.length - 1) * lh) / 2;
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={6}
        fill={terminal ? "rgba(245,247,250,0.07)" : "none"}
        stroke={dashed ? STROKE_DIM : STROKE}
        strokeWidth={terminal ? 1.4 : 1.1}
        strokeDasharray={dashed ? "3 3" : undefined}
        vectorEffect="non-scaling-stroke"
      />
      {lines.map((l, i) => (
        <text
          key={i}
          x={x + w / 2}
          y={startY + i * lh}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={fontSize}
          fontFamily="var(--ff-mono), monospace"
          fill={dashed ? TEXT_DIM : TEXT}
        >
          {l}
        </text>
      ))}
      {step != null && (
        <g transform={`translate(${Math.max(x - 9, 9)}, ${Math.max(y - 9, 9)})`}>
          <circle r="8" fill="var(--bg-2)" stroke={STROKE} strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <text textAnchor="middle" dominantBaseline="central" dy="0.5" fontSize="8.5" fontFamily="var(--ff-mono), monospace" fill={TEXT}>
            {step}
          </text>
        </g>
      )}
    </g>
  );
}

function Arrow({ x1, y1, x2, y2, dashed = false }: { x1: number; y1: number; x2: number; y2: number; dashed?: boolean }) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const ah = 5;
  const ax = x2 - ah * Math.cos(angle - Math.PI / 7);
  const ay = y2 - ah * Math.sin(angle - Math.PI / 7);
  const bx = x2 - ah * Math.cos(angle + Math.PI / 7);
  const by = y2 - ah * Math.sin(angle + Math.PI / 7);
  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={dashed ? STROKE_DIM : STROKE}
        strokeWidth={dashed ? 1 : 1.2}
        strokeLinecap="round"
        strokeDasharray={dashed ? "3 3" : undefined}
        vectorEffect="non-scaling-stroke"
      />
      <polyline points={`${ax},${ay} ${x2},${y2} ${bx},${by}`} fill="none" stroke={dashed ? STROKE_DIM : STROKE} strokeWidth={1.2} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </g>
  );
}

function Diagram({ id, viewBox, glow, children }: { id: string; viewBox: string; glow: { cx: number; cy: number }; children: ReactNode }) {
  return (
    <svg viewBox={viewBox} className="h-full w-full" role="img" aria-label="Simplified system flow diagram">
      <defs>
        <radialGradient id={`${id}-glow`} cx={glow.cx} cy={glow.cy} r="0.75">
          <stop offset="0" stopColor="#fff" stopOpacity="0.08" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id}-glow)`} />
      {children}
    </svg>
  );
}

/** MFI Assistant: question in → session check → general vs personal answers → reply. */
export function MfiFlow() {
  return (
    <Diagram id="mfi-flow" viewBox="0 0 360 290" glow={{ cx: 0.5, cy: 0.2 }}>
      <Box x={95} y={10} w={170} h={38} label={"Borrower asks\n(Hindi / English)"} terminal step={1} />
      <Arrow x1={180} y1={48} x2={180} y2={70} />
      <Box x={95} y={72} w={170} h={44} label={"Session check\n(read-only · live · unexpired)"} step={2} />

      <Arrow x1={145} y1={116} x2={80} y2={138} />
      <Arrow x1={215} y1={116} x2={280} y2={138} />
      <Box x={5} y={140} w={155} h={46} label={"General question\n→ MongoDB (HI/EN)"} step={3} />
      <Box x={200} y={140} w={155} h={46} label={"Personal question\n→ loan records"} step={3} />

      <Arrow x1={82} y1={186} x2={160} y2={218} />
      <Arrow x1={278} y1={186} x2={200} y2={218} />
      <Box x={95} y={220} w={170} h={38} label="Answer returned to borrower" terminal step={4} />

      <Arrow x1={265} y1={29} x2={300} y2={50} dashed />
      <Box x={300} y={14} w={55} h={62} label={"Voice Q →\nIndicConf.\n(beta)"} dashed />
    </Diagram>
  );
}

/** Face Attendance: capture → quality checks → face selection → recognition → mark. */
export function FaceFlow() {
  return (
    <Diagram id="face-flow" viewBox="0 0 360 290" glow={{ cx: 0.5, cy: 0.15 }}>
      <Box x={95} y={10} w={170} h={34} label="Photo captured on phone" terminal step={1} />
      <Arrow x1={180} y1={44} x2={180} y2={64} />
      <Box x={95} y={66} w={170} h={44} label={"Lighting & blur check"} step={2} />
      <Arrow x1={265} y1={88} x2={300} y2={88} dashed />
      <Box x={300} y={66} w={55} h={44} label={"Reject →\nretake"} dashed />

      <Arrow x1={180} y1={110} x2={180} y2={130} />
      <Box x={95} y={132} w={170} h={44} label={"Multi-face detection +\nprimary tracker"} step={3} />
      <Arrow x1={180} y1={176} x2={180} y2={196} />
      <Box x={95} y={198} w={170} h={38} label={"Recognition\n(InsightFace Antelope v2)"} step={4} />
      <Arrow x1={180} y1={236} x2={180} y2={256} />
      <Box x={95} y={258} w={170} h={30} label="Attendance marked" terminal step={5} />
    </Diagram>
  );
}

/** Customer Support Chatbot: guardrails + classify → safety bypass or policy-gated action → audited outcome. */
export function SupportFlow() {
  return (
    <Diagram id="support-flow" viewBox="0 0 360 320" glow={{ cx: 0.5, cy: 0.15 }}>
      <Box x={95} y={8} w={170} h={34} label={"Message in\n(any channel)"} terminal step={1} />
      <Arrow x1={180} y1={42} x2={180} y2={60} />
      <Box x={95} y={62} w={170} h={44} label={"Guardrails +\nintent classification"} step={2} />
      <Arrow x1={265} y1={72} x2={300} y2={58} dashed />
      <Box x={300} y={14} w={55} h={62} label={"Read-only\nQ&A → shop\nassistant"} dashed />

      <Arrow x1={145} y1={106} x2={85} y2={128} />
      <Arrow x1={215} y1={106} x2={275} y2={128} />
      <Box x={10} y={130} w={150} h={46} label={"Safety intent\n→ human (P0)"} terminal step={3} />
      <Box x={200} y={130} w={150} h={46} label={"Action intent\n→ policy gate"} step={3} />

      <Arrow x1={275} y1={176} x2={180} y2={196} />
      <Box x={95} y={196} w={170} h={54} label={"Policy gate\nDENY · REVIEW ·\nVERIFY · APPROVE"} step={4} />

      <Arrow x1={145} y1={250} x2={85} y2={272} />
      <Arrow x1={215} y1={250} x2={275} y2={272} />
      <Box x={10} y={274} w={150} h={42} label={"Human review\nticket created"} terminal step={5} />
      <Box x={200} y={274} w={150} h={42} label={"Idempotent\naction API call"} terminal step={5} />
    </Diagram>
  );
}

/** VaultAI: command in → local agent → confirmation card → vault API → audited action. */
export function VaultFlow() {
  return (
    <Diagram id="vault-flow" viewBox="0 0 360 290" glow={{ cx: 0.5, cy: 0.15 }}>
      <Box x={95} y={8} w={170} h={34} label={"Command in\n(EN / HI / Hinglish)"} terminal step={1} />
      <Arrow x1={180} y1={42} x2={180} y2={62} />
      <Box x={95} y={64} w={170} h={40} label={"Local LLM agent\n(Qwen3-4B, tool calling)"} step={2} />
      <Arrow x1={265} y1={24} x2={300} y2={40} dashed />
      <Box x={300} y={10} w={55} h={60} label={"Voice in →\nWhisper +\nwake word"} dashed />

      <Arrow x1={180} y1={104} x2={180} y2={124} />
      <Box x={95} y={126} w={170} h={42} label={"Confirmation card\n(shows exact change)"} step={3} />
      <Arrow x1={265} y1={142} x2={300} y2={152} dashed />
      <Box x={300} y={126} w={55} h={42} label={"Cancelled\nby user"} dashed />

      <Arrow x1={180} y1={168} x2={180} y2={188} />
      <Box x={95} y={190} w={170} h={40} label={"Vault API call\nas logged-in user"} step={4} />
      <Arrow x1={180} y1={230} x2={180} y2={250} />
      <Box x={95} y={252} w={170} h={38} label={"Action applied\n(audit trail intact)"} terminal step={5} />
    </Diagram>
  );
}

export const ARCHIVE_FLOWS: Record<string, () => ReactNode> = {
  VaultAI: VaultFlow,
  "Customer Support Chatbot": SupportFlow,
  "Microfinance Chatbot": MfiFlow,
  "Face Attendance System": FaceFlow,
};
