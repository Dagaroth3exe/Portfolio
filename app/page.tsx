import Apparatus from "./components/graph/Apparatus";
import Archive from "./components/graph/Archive";
import Contact from "./components/graph/Contact";
import Experiments from "./components/graph/Experiments";
import Hero from "./components/graph/Hero";
import Interests from "./components/graph/Interests";
import Timeline from "./components/graph/Timeline";
import Viva from "./components/graph/Viva";

export default function Home() {
  return (
    <main id="main" className="column">
      <Hero />
      <Experiments />
      <Archive />
      <Timeline />
      <Apparatus />
      <Viva />
      <Interests />
      <Contact />
    </main>
  );
}
