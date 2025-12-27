import React from "react";
import { Carousel } from "react-bootstrap";

// Helper to convert an Instagram post/reel URL into an embeddable URL
const toInstagramEmbedUrl = (url) => {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  // Ensure trailing slash removed, then append /embed
  const base = trimmed.replace(/\/?$/, "");
  // Supports /p/<id>/ or /reel/<id>/ and profile posts
  return `${base}/embed`;
};

const MediaCarousel = ({ images = [], instagramUrls = [], interval = 5000 }) => {
  const slides = [];

  // Add Instagram embeds first if provided
  instagramUrls.forEach((u, idx) => {
    const embed = toInstagramEmbedUrl(u);
    if (embed) {
      slides.push({ type: "instagram", src: embed, key: `ig-${idx}` });
    }
  });

  // Fallback/local images
  images.forEach((img, idx) => {
    if (img) slides.push({ type: "image", src: img, key: `img-${idx}` });
  });

  if (!slides.length) return null;

  return (
    <div className="blog-carousel">
      <Carousel interval={interval} fade>
        {slides.map((s) => (
          <Carousel.Item key={s.key}>
            {s.type === "instagram" ? (
              <div className="ratio ratio-16x9">
                <iframe
                  src={s.src}
                  title="Instagram embed"
                  allow="encrypted-media"
                  allowFullScreen
                  frameBorder="0"
                  style={{ width: "100%", height: "100%" }}
                />
              </div>
            ) : (
              <img
                src={s.src}
                className="d-block w-100 blog-image"
                alt="Featured media"
                loading="lazy"
              />
            )}
          </Carousel.Item>
        ))}
      </Carousel>
    </div>
  );
};

export default MediaCarousel;