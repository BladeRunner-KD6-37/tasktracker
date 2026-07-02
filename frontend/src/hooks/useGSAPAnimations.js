import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * useGSAPAnimations – registers common scroll‑based animations.
 * Call this hook inside any component that renders elements you want to animate.
 * It respects `prefers-reduced-motion` and will not run animations when the user requests reduced motion.
 */
export default function useGSAPAnimations() {
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (prefersReduced.matches) return;

    // Hero / header fade & slide
    const header = document.querySelector('.app-header');
    if (header) {
      gsap.from(header, { opacity: 0, y: -30, duration: 0.8, ease: 'power2.out' });
    }

    // Section reveal – any element with .reveal class
    const reveals = document.querySelectorAll('.reveal');
    reveals.forEach((el) => {
      gsap.from(el, {
        scrollTrigger: {
          trigger: el,
          start: 'top 80%',
          toggleActions: 'play none none reverse',
        },
        opacity: 0,
        y: 30,
        duration: 0.6,
        ease: 'power2.out',
      });
    });

    // Cards stagger
    const cards = document.querySelectorAll('.task-card');
    if (cards.length) {
      gsap.from(cards, {
        scrollTrigger: {
          trigger: '.tasks-grid',
          start: 'top 80%',
        },
        opacity: 0,
        y: 20,
        stagger: 0.1,
        duration: 0.5,
        ease: 'power2.out',
      });
    }

    // Image hover scale (GSAP hover animation)
    const imgs = document.querySelectorAll('.img-zoom');
    imgs.forEach((img) => {
      img.addEventListener('mouseenter', () => {
        gsap.to(img, { scale: 1.05, duration: 0.3, ease: 'power2.out' });
      });
      img.addEventListener('mouseleave', () => {
        gsap.to(img, { scale: 1, duration: 0.3, ease: 'power2.out' });
      });
    });

    // Navbar hide/show on scroll
    const navbar = document.querySelector('.app-header');
    if (navbar) {
      ScrollTrigger.create({
        start: 'top -10%',
        end: 99999,
        onUpdate: (self) => {
          if (self.direction === 1) {
            gsap.to(navbar, { y: '-100%', duration: 0.3, ease: 'power2.out' });
          } else {
            gsap.to(navbar, { y: '0%', duration: 0.3, ease: 'power2.out' });
          }
        },
      });
    }

    // Footer reveal
    const footer = document.querySelector('.app-footer');
    if (footer) {
      gsap.from(footer, {
        scrollTrigger: {
          trigger: footer,
          start: 'top 90%',
        },
        opacity: 0,
        y: 20,
        duration: 0.6,
        ease: 'power2.out',
      });
    }

    // Cleanup on unmount
    return () => {
      ScrollTrigger.getAll().forEach((st) => st.kill());
    };
  }, []);
}
