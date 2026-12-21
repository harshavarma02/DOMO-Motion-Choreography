import { StrictMode, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '../skills/domo/templates/gsap';
import { SmoothScroll } from '../skills/domo/templates/SmoothScroll';
import { ScrollChoreography } from '../skills/domo/templates/ScrollChoreography';
import { MaskedHeading } from '../skills/domo/templates/MaskedHeading';

const instances = new Set<Lenis>();
const { on, destroy } = Lenis.prototype;
Lenis.prototype.on = function (this: Lenis, ...args: Parameters<typeof on>) {
  instances.add(this);
  return on.apply(this, args);
} as typeof on;
Lenis.prototype.destroy = function () {
  instances.delete(this);
  destroy.call(this);
};

function Demo({ route, extra }: { route: string; extra: boolean }) {
  const scope = useRef<HTMLElement>(null);
  return (
    <>
      {extra && <div id="extra"><SmoothScroll /></div>}
      <SmoothScroll />
      <main ref={scope}>
        <section data-hero-section style={{ height: 600 }}>
          <div data-hero-copy><MaskedHeading delay={10} text="Hello world" /></div>
          <div data-hero-visual />
        </section>
        <div id="edge" data-reveal="row" style={{ position: 'absolute', top: 570 }}>Edge</div>
        <div style={{ height: 900 }} />
        <div id="row" data-reveal="row" style={{ opacity: 0.8, filter: 'contrast(1.1)' }}>
          <button id="link">Focus me</button>
        </div>
        <div id="rail" data-scroll-rail><div id="card" data-reveal="row">Card</div></div>
      </main>
      <div id="outside" data-reveal="row">Outside</div>
      <ScrollChoreography routeKey={route} scope={scope} />
    </>
  );
}

const root = createRoot(document.getElementById('root')!);
const mount = (route: string, extra: boolean) =>
  root.render(<StrictMode><Demo route={route} extra={extra} /></StrictMode>);
Object.assign(window, {
  mount,
  unmount: () => root.unmount(),
  triggerCount: () => ScrollTrigger.getAll().length,
  providers: () => instances.size,
  sample(top: number) {
    window.scrollTo(0, top);
    ScrollTrigger.update();
    return gsap.getProperty('[data-hero-copy]', 'y');
  },
});
mount('home', true);
