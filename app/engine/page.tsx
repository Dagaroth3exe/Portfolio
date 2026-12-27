import type { Metadata } from "next";
import EngineLab from "../components/graph/EngineLab";

export const metadata: Metadata = {
  title: "V8 engine",
  description: "A running V8 you can rev, take apart and look inside, to see how the four strokes work.",
};

export default function Page() {
  return <EngineLab />;
}
