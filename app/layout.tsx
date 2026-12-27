import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Mat from "./components/graph/Mat";
import SiteNav from "./components/graph/SiteNav";
import SmoothScroll from "./components/SmoothScroll";
import { TransitionProvider } from "./components/Transition";

// The font files live in the repo, so a build never has to download them from Google
const body = localFont({
  src: [
    { path: "./fonts/ibm-plex-sans-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/ibm-plex-sans-latin-500-normal.woff2", weight: "500" },
    { path: "./fonts/ibm-plex-sans-latin-600-normal.woff2", weight: "600" },
  ],
  variable: "--ff-body",
  display: "swap",
});

const mono = localFont({
  src: [
    { path: "./fonts/ibm-plex-mono-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/ibm-plex-mono-latin-500-normal.woff2", weight: "500" },
    { path: "./fonts/ibm-plex-mono-latin-600-normal.woff2", weight: "600" },
  ],
  variable: "--ff-mono",
  display: "swap",
  adjustFontFallback: false,
});

/** Hindi in the voice and microfinance figures. */
const devanagari = localFont({
  src: "./fonts/ibm-plex-sans-devanagari-devanagari-500-normal.woff2",
  weight: "500",
  variable: "--ff-deva",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});

/** Handwriting, only for the red margin notes. */
const hand = localFont({
  src: "./fonts/kalam-latin-400-normal.woff2",
  weight: "400",
  variable: "--ff-hand",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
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
        {/* Enable motion pre-states only when JS runs — content is never hidden without it. The intro
            covers the home page once per visit, from the first paint, and never for longer than 15s. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var c=document.documentElement.classList;c.add('js-motion');try{if(location.pathname==='/'&&!location.hash&&!sessionStorage.getItem('v8')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){c.add('v8-on');setTimeout(function(){c.remove('v8-on')},15000)}}catch(e){}})()`,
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
