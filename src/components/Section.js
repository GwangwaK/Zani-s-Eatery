import React, { useEffect, useState } from "react";
import { Container, Row, Col } from "react-bootstrap";
import { Link } from "react-router-dom";
import "../styles/HersoSection.css";

export const HeroSection = ({
  itemImage,
  itemTitle,
  itemPrice,
  itemSubtitle,
  itemDescription,
  itemRating,
  itemReviewsCount,
  itemReviewQuote,
  itemReviewAuthor,
  itemReviews = [], // [{ text, author }]
  itemReviewInterval = 5000,
}) => {
  const [reviewIndex, setReviewIndex] = useState(0);

  useEffect(() => {
    if (!itemReviews || itemReviews.length === 0) return;
    const timer = setInterval(() => {
      setReviewIndex((i) => (i + 1) % itemReviews.length);
    }, itemReviewInterval);
    return () => clearInterval(timer);
  }, [itemReviews, itemReviewInterval]);
  return (
    <section className="hero_section">
      <Container>
        <Row className="align-items-center">
          <Col lg={7} className="mb-5 mb-lg-0">
            <div className="position-relative">
              <img
                src={itemImage || "/logo.jpg"}
                className="img-fluid hero-image"
                alt={itemTitle || "Featured Item"}
              />
              <div className="price_badge">
                <div className="badge_text">
                  <h4 className="h4_xs">Only</h4>
                  <h4 className="h3_lg">{itemPrice}</h4>
                </div>
              </div>
            </div>
          </Col>

          <Col lg={5}>
            <div className="hero_text">
              <h1 className="hero-title">
                <span>{itemTitle}</span>
              </h1>
              <h2 className="hero-subtitle">{itemSubtitle}</h2>
              {/* Inline price for small screens to complement the badge */}
              <div className="hero-price-inline d-md-none">
                <strong>Only</strong> <span className="price-value">{itemPrice}</span>
              </div>

              <p className="hero-description">{itemDescription}</p>

              <div className="button-group">
                <Link to="/menu" className="btn order_now">
                  Order Now
                </Link>
                <Link to="/menu" className="btn view_menu">
                  View Full Menu
                </Link>
              </div>

              <div className="rating">
                {Array.from({ length: 5 }, (_, i) => (
                  <i
                    key={i}
                    className={`fas fa-star${
                      itemRating && itemRating > i ? "" : "-half-alt"
                    }`}
                  ></i>
                ))}
                <span className="rating-value">{itemRating}</span>
                {itemReviewsCount ? (
                  <span className="reviews-count">({itemReviewsCount} reviews)</span>
                ) : (
                  <span className="reviews-count">(reviews)</span>
                )}
              </div>

              {/* Rotating testimonial: if array provided use it; else show single quote */}
              {itemReviews && itemReviews.length > 0 ? (
                <blockquote className="hero-review" aria-live="polite">
                  <i className="bi bi-quote"></i>
                  <span className="review-text">{itemReviews[reviewIndex]?.text}</span>
                  {itemReviews[reviewIndex]?.author && (
                    <footer className="review-author">— {itemReviews[reviewIndex]?.author}</footer>
                  )}
                </blockquote>
              ) : (
                itemReviewQuote && (
                  <blockquote className="hero-review">
                    <i className="bi bi-quote"></i>
                    <span className="review-text">{itemReviewQuote}</span>
                    {itemReviewAuthor && (
                      <footer className="review-author">— {itemReviewAuthor}</footer>
                    )}
                  </blockquote>
                )
              )}
            </div>
          </Col>
        </Row>
      </Container>
    </section>
  );
};

export default HeroSection;
