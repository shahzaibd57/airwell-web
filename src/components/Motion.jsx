"use client";
import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { motionSettings } from '@/lib/motion-settings';
gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function Motion({ children }) {
  // Keep all GSAP animations inside this component.
  const scope = useRef(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(motionSettings.mediaQuery, () => {
      const heroImage = scope.current?.querySelector('.hero-photo img');
      const heroReveal = scope.current?.querySelectorAll('[data-hero-reveal]');
      // A gentle photographic entrance, without autoplay or scroll hijacking.
      if (heroImage) gsap.from(heroImage, {
        scale: 1.035,
        duration: 1.1,
        ease: 'power2.out',
        clearProps: 'transform'
      });
      // Hero animation on page load.
      if (heroReveal?.length) gsap.from(heroReveal, {
        opacity: 0,
        y: motionSettings.distance,
        duration: motionSettings.duration,
        stagger: motionSettings.stagger,
        ease: motionSettings.ease,
        clearProps: 'all'
      });
      const systems = scope.current?.querySelectorAll('.systems > span');
      if (systems?.length) gsap.from(systems, {
        opacity: 0,
        y: 14,
        duration: .65,
        stagger: .09,
        delay: .4,
        ease: 'power3.out',
        clearProps: 'all'
      });
      // Reveal sections when they enter the viewport.
      gsap.utils.toArray('[data-reveal]').forEach(el => {
        gsap.from(el, {
          opacity: 0,
          y: motionSettings.distance,
          duration: motionSettings.duration,
          ease: motionSettings.ease,
          scrollTrigger: { trigger: el, start: 'top 92%', once: true },
          clearProps: 'all'
        });
      });
      // Reveal cards one after another.
      gsap.utils.toArray('[data-stagger]').forEach(el => {
        const children = Array.from(el.children);
        if (!children.length) return;
        gsap.from(children, {
          opacity: 0,
          y: motionSettings.distance,
          duration: motionSettings.duration,
          stagger: motionSettings.stagger,
          ease: motionSettings.ease,
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          clearProps: 'all'
        });
      });
      // Give the homepage section headings and trust checklist their own entrance.
      scope.current?.querySelectorAll('.hvac-services .section-heading, .parts-section .section-heading').forEach(el => {
        gsap.from(el.children, {
          opacity: 0,
          y: 20,
          duration: .7,
          stagger: .12,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          clearProps: 'all'
        });
      });
      const checklist = scope.current?.querySelector('.hvac-checklist');
      if (checklist) gsap.from(checklist.children, {
        opacity: 0,
        x: -14,
        duration: .55,
        stagger: .1,
        ease: 'power3.out',
        scrollTrigger: { trigger: checklist, start: 'top 90%', once: true },
        clearProps: 'all'
      });
    });
    return () => mm.revert();
  }, { scope });
  return <div ref={scope}>{children}</div>;
}
