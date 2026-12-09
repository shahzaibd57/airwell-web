"use client";

import { useRef } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { motionSettings } from '@/lib/motion-settings';

gsap.registerPlugin(useGSAP, ScrollTrigger);

// Keep transitions short and never interfere with the window's scroll position.
export default function PageTransition({ children }) {
  const scope = useRef(null);
  const pathname = usePathname();

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add(motionSettings.mediaQuery, () => {
      if (scope.current) gsap.fromTo(scope.current, { opacity: 0, y: 18 }, {
        opacity: 1,
        y: 0,
        duration: .55,
        ease: 'power3.out',
        clearProps: 'opacity,transform'
      });
      const bannerElements = scope.current?.querySelectorAll('.page-banner .container > *');
      if (bannerElements?.length) gsap.from(bannerElements, {
        opacity: 0,
        y: motionSettings.distance,
        duration: motionSettings.duration,
        stagger: motionSettings.stagger,
        ease: motionSettings.ease,
        clearProps: 'opacity,transform'
      });

      // These screens do not use the homepage's Motion section wrapper.
      const pageElements = scope.current?.querySelectorAll('.contact-layout > *, .product-detail > *, .product-information > *, .faq-topics > *, [data-page-reveal]') || [];
      pageElements.forEach((element, index) => {
        gsap.from(element, {
          opacity: 0,
          y: motionSettings.distance,
          duration: motionSettings.duration,
          delay: (index % 2) * motionSettings.stagger,
          ease: motionSettings.ease,
          scrollTrigger: { trigger: element, start: 'top 94%', once: true },
          clearProps: 'opacity,transform'
        });
      });
    });
    return () => media.revert();
  }, { scope, dependencies: [pathname], revertOnUpdate: true });

  return <div ref={scope}>{children}</div>;
}
