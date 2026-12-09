"use client";

import { useEffect, useRef, useState } from "react";

export function showDeliveryFeedback(message, type = "request", origin = null) {
  window.dispatchEvent(new CustomEvent("airwell:delivery-feedback", { detail: { message, type, origin } }));
}

export default function DeliveryFeedback({ animation }) {
  const [feedback, setFeedback] = useState(null);
  const [flight, setFlight] = useState(null);
  const timer = useRef(null);
  const flightTimer = useRef(null);
  const highlightTimer = useRef(null);

  useEffect(() => {
    function show(event) {
      window.clearTimeout(timer.current);
      window.clearTimeout(flightTimer.current);
      window.clearTimeout(highlightTimer.current);
      document.querySelector(".cart-link")?.classList.remove("cart-arrival");
      setFlight(null);
      const { message, type, origin } = event.detail;
      setFeedback({ message, type, origin, id: Date.now() });
      timer.current = window.setTimeout(() => {
        setFeedback(null);
        const cart = document.querySelector(".cart-link");
        if (type !== "cart" || !cart) return;
        const rect = cart.getBoundingClientRect();
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || rect.bottom < 0 || rect.top > window.innerHeight) return;
        setFlight({ x: rect.left + rect.width / 2 - window.innerWidth / 2, y: rect.top + rect.height / 2 - window.innerHeight / 2 });
        flightTimer.current = window.setTimeout(() => {
          setFlight(null);
          cart.classList.add("cart-arrival");
          highlightTimer.current = window.setTimeout(() => cart.classList.remove("cart-arrival"), 900);
        }, 650);
      }, 2000);
    }
    window.addEventListener("airwell:delivery-feedback", show);
    return () => {
      window.removeEventListener("airwell:delivery-feedback", show);
      window.clearTimeout(timer.current);
      window.clearTimeout(flightTimer.current);
      window.clearTimeout(highlightTimer.current);
      document.querySelector(".cart-link")?.classList.remove("cart-arrival");
    };
  }, []);

  return <div className="delivery-feedback-live" role="status" aria-live="polite">
    {feedback && <div className={`delivery-feedback${feedback.origin ? " delivery-feedback-from-tap" : ""}`} key={feedback.id} style={feedback.origin ? { "--tap-x": `${feedback.origin.x}px`, "--tap-y": `${feedback.origin.y}px` } : undefined}>
      <div className="delivery-scene" aria-hidden="true">
        <iframe srcDoc={animation} title="Delivery animation" tabIndex={-1} sandbox=""/>
      </div>
      {feedback.type !== "cart" && <div className="delivery-feedback-copy"><span className="delivery-feedback-check" aria-hidden="true">✓</span><strong>{feedback.message}</strong></div>}
    </div>}
    {flight && <div className="delivery-package-flight" style={{ "--flight-x": `${flight.x}px`, "--flight-y": `${flight.y}px` }} aria-hidden="true">
      <svg viewBox="0 0 90 55" width="90" height="55">
        <circle cx="20" cy="43" r="9" fill="#16314b"/><circle cx="70" cy="43" r="9" fill="#16314b"/>
        <circle cx="20" cy="43" r="4" fill="#e2e8f0"/><circle cx="70" cy="43" r="4" fill="#e2e8f0"/>
        <rect x="4" y="10" width="23" height="20" rx="3" fill="#00558f"/>
        <path d="M10 41c0-10 8-15 19-15h13l5 12h13l5-23h6l2 23c5 0 8 3 8 7H61c-3-7-9-7-14-2H30c-3-7-12-7-16-1z" fill="#008acb"/>
        <path d="M29 23c0-3 13-4 18 1l-2 4H28z" fill="#16314b"/>
        <path d="M40 13l8 12 10 2-1 3-12-1-10-10z" fill="#f7b7a3"/>
        <path d="M34 14c0-6 10-7 12 0l2 12H33z" fill="#36c9f4"/>
        <circle cx="41" cy="8" r="5" fill="#f7b7a3"/><path d="M35 8c0-7 10-9 12-2v2z" fill="#006db7"/>
      </svg>
    </div>}
  </div>;
}
