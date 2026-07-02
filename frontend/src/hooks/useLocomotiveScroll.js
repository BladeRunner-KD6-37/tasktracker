import { useEffect, useRef } from 'react';
import LocomotiveScroll from 'locomotive-scroll';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * useLocomotiveScroll – Initializes Locomotive Scroll on the provided container.
 * It also sets up ScrollTrigger.scrollerProxy to sync GSAP with Locomotive's scroll.
 *
 * @param {React.RefObject<HTMLElement>} containerRef – Ref to the scroll container.
 * @returns {LocomotiveScroll | null} The locomotive scroll instance (or null if disabled).
 */
export default function useLocomotiveScroll(containerRef) {
  const scrollRef = useRef(null);

  useEffect(() => {
    // Respect prefers-reduced-motion
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (prefersReduced.matches) {
      return; // do not initialize smooth scrolling
    }

    if (!containerRef.current) return;

    const locoScroll = new LocomotiveScroll({
      el: containerRef.current,
      smooth: true,
      direction: 'vertical',
      smartphone: { smooth: true },
      tablet: { smooth: true },
    });
    scrollRef.current = locoScroll;

    // ScrollTrigger proxy
    ScrollTrigger.scrollerProxy(containerRef.current, {
      scrollTop(value) {
        return arguments.length
          ? locoScroll.scrollTo(value, 0, 0)
          : locoScroll.scroll.instance.scroll.y;
      },
      getBoundingClientRect() {
        return { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight };
      },
      pinType: containerRef.current.style.transform ? 'transform' : 'fixed',
    });

    const refresh = () => {
      locoScroll.update();
      ScrollTrigger.refresh();
    };
    window.addEventListener('load', refresh);
    window.addEventListener('resize', refresh);

    return () => {
      window.removeEventListener('load', refresh);
      window.removeEventListener('resize', refresh);
      locoScroll.destroy();
      ScrollTrigger.removeEventListener('refresh', refresh);
    };
  }, [containerRef]);

  return scrollRef.current;
}
