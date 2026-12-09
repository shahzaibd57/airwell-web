"use client";
import { useState } from 'react';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';

export default function ReviewSlider({ reviews }) {
  const [index, setIndex] = useState(0);
  return <div className="review-section">
    <div className="section-heading">
      <div>
        <span className="eyebrow">Customer feedback</span>
        <h2>What Our Customers Say</h2>
      </div>
      {reviews.length > 1 && <div className="slider-controls">
        <button
          className="icon-btn"
          aria-label="Previous review"
          onClick={() => setIndex(i => (i - 1 + reviews.length) % reviews.length)}
        >
          <ChevronLeft />
        </button>
        <button
          className="icon-btn"
          aria-label="Next review"
          onClick={() => setIndex(i => (i + 1) % reviews.length)}
        >
          <ChevronRight />
        </button>
      </div>}
    </div>
    {reviews.length ? <div className="review-grid" aria-live="polite">
      {Array.from({ length: Math.min(2, reviews.length) }, (_, i) => reviews[(index + i) % reviews.length]).map(r => <article className="review" key={r._id}>
        <Quote size={27}/>
        <p>{r.quote}</p>
        <div>
          <span>
            <strong>{r.name}</strong>
            <small>{r.role || 'Verified customer'}</small>
          </span>
          <span className="stars" aria-label={`${r.rating} out of 5 stars`}>
            {Array.from({ length: r.rating }, (_, i) => <Star key={i} fill="currentColor" size={15}/>)}
          </span>
        </div>
      </article>)}
    </div> : <div className="review empty-review">
      <Quote size={28}/>
      <p>Verified customer feedback will appear here when published.</p>
    </div>}
  </div>;
}
