import React, { useEffect, useState } from "react";

// Simple rotating testimonials block suitable for pages like Blog.
// Props:
// - reviews: array of { text: string, author?: string }
// - intervalMs: number (default 5000)
// - title: optional heading text
const Testimonials = ({ reviews = [], intervalMs = 5000, title = "What our customers say" }) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!reviews || reviews.length <= 1) return; // no rotation if 0/1 items
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % reviews.length);
    }, intervalMs);
    return () => clearInterval(id);
  }, [reviews, intervalMs]);

  const current = reviews && reviews.length ? reviews[index] : null;

  return (
    <div className="testimonials-section">
      {title && <h4 className="testimonials-title">{title}</h4>}
      {current ? (
        <blockquote className="testimonial" aria-live="polite">
          <i className="bi bi-quote"></i>
          <span className="testimonial-text">{current.text}</span>
          {current.author && (
            <footer className="testimonial-author">— {current.author}</footer>
          )}
        </blockquote>
      ) : (
        <p className="text-muted">No reviews yet.</p>
      )}
    </div>
  );
};

export default Testimonials;