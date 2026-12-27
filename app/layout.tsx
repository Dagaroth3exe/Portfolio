import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, IBM_Plex_Sans_Devanagari, Kalam } from "next/font/google";
import "./globals.css";
import Mat from "./components/graph/Mat";
import SiteNav from "./components/graph/SiteNav";
import SmoothScroll from "./components/SmoothScroll";
import { TransitionProvider } from "./components/Transition";

const body = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--ff-body",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--ff-mono",
  display: "swap",
});

/** Hindi in the voice and microfinance figures. */
const devanagari = IBM_Plex_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["500"],
  variable: "--ff-deva",
  display: "swap",
  preload: false,
});

/** Handwriting, only for the red margin notes. */
const hand = Kalam({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--ff-hand",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL("https://rp3-pi.vercel.app"),
  title: {
    default: "Rishabh Parashar — AI Engineer",
    template: "%s — Rishabh Parashar",
  },
  description:
    "Rishabh Parashar is an AI engineer building on-premise LLM agents, voice AI in English, Hindi and Hinglish, and computer vision. Based in Noida, India.",
  openGraph: {
    title: "Rishabh Parashar — AI that actually ships",
    description: "AI engineer: LLM agents with tool calling, voice AI in Indian languages, computer vision and model fine-tuning.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#1e6b46",
  colorScheme: "light",
  // Lets the phone tab bar sit clear of the home indicator
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${body.variable} ${mono.variable} ${devanagari.variable} ${hand.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Enable motion pre-states only when JS runs — content is never hidden without it */}
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.classList.add('js-motion')`,
          }}
        />
      </head>
      <body>
        <SmoothScroll>
          <TransitionProvider>
            <Mat>
              <SiteNav />
              {children}
            </Mat>
          </TransitionProvider>
        </SmoothScroll>
      </body>
    </html>
  );
}
