import { SmoothScroll } from "@/components/SmoothScroll";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { Message } from "@/components/Message";
import { HallOfWork } from "@/components/HallOfWork";
import { ResumeDetails } from "@/components/ResumeDetails";
import { Footer } from "@/components/Footer";
import { Scene } from "@/components/three";
import { ParticleCursor } from "@/components/cursor/ParticleCursor";

export default function Home() {
  return (
    <SmoothScroll>
      <Nav />
      <main>
        <Hero />
        <Message />
        <HallOfWork />
        <ResumeDetails />
      </main>
      <Footer />
      <Scene />
      <ParticleCursor />
    </SmoothScroll>
  );
}
