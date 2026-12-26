"use client";

import { createVoice } from "../../lib/sketch/voice";
import SketchCanvas from "./SketchCanvas";

export default function VoiceStrip() {
  return (
    <figure>
      <SketchCanvas make={createVoice} label="Voice waveforms for hello, namaste and haan bolo" className="h-[190px]" />
      <figcaption className="text-center text-[17px] leading-[27px]">
        My voice pipelines listen in English, Hindi and Hinglish.
      </figcaption>
    </figure>
  );
}
