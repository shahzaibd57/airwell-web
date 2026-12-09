"use client";

import { useRef } from "react";

export default function ProductMarquee({ children }) {
  const drag = useRef(null);
  const moved = useRef(false);

  function onPointerDown(event) {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    drag.current = { x: event.clientX, scroll: event.currentTarget.scrollLeft };
    moved.current = false;
  }

  function onPointerMove(event) {
    if (!drag.current) return;
    const distance = event.clientX - drag.current.x;
    if (Math.abs(distance) > 5) {
      moved.current = true;
      event.currentTarget.classList.add("is-dragging");
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.scrollLeft = drag.current.scroll - distance;
    }
  }

  function onPointerEnd(event) {
    drag.current = null;
    event.currentTarget.classList.remove("is-dragging");
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }

  return <div className="parts-marquee" aria-label="Featured spare parts"
    onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd}
    onDragStart={event => event.preventDefault()}
    onClickCapture={event => { if (moved.current) { event.preventDefault(); event.stopPropagation(); moved.current = false; } }}>
    {children}
  </div>;
}
