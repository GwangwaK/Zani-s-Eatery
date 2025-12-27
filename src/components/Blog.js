import React from "react";
import { Row, Col } from "react-bootstrap";
import PromotionImage from "./assets/zani_f.jpeg";
import Belungu from "./assets/belungu.jpeg";
import Babface1 from "./assets/babface_1.jpg";
import Grotiies from "./assets/grotiies.jpg";
import Chomies from "./assets/chomies.jpeg";
import MediaCarousel from "./MediaCarousel";
import Testimonials from "./Testimonials";
import PageSection from './PageSection';
import '../styles/Blog.css';

function Section4() {
  const instaUrls = (typeof window !== 'undefined' && window.__ENV && Array.isArray(window.__ENV.INSTAGRAM_POST_URLS)
    ? window.__ENV.INSTAGRAM_POST_URLS
    : []);
  const reviews = [
    { text: "Best burger in town — juicy, flavorful, and perfectly crispy fries!", author: "Thando M." },
    { text: "Friendly service and the fries are next-level.", author: "Naledi K." },
    { text: "Double Patty is my go-to. Always fresh and tasty!", author: "Sibusiso R." },
    { text: "Value for money and great portions.", author: "Aisha B." },
  ];
  return (
    <>
      <PageSection
        title="Food & Vibes"
        subtitle="Stories from the kitchen and beyond."
        variant="light"
        center
      >
        <Row className="align-items-center">
          <Col lg={6} className="text-center mb-4 mb-lg-0">
            <MediaCarousel
              instagramUrls={instaUrls}
              images={[Belungu, Babface1, Grotiies, Chomies, PromotionImage]}
            />
          </Col>
          <Col lg={6} className="px-lg-4">
            <div className="blog-content">
              <h3 className="blog-heading">Nothing brings people together like a good burger and good vibes</h3>
              <p>
                From the sizzle of the grill to the crunch of fresh greens, we love
                sharing quick tips, behind-the-scenes moments, and the playlists that
                keep our kitchen moving. Grab a seat, relax, and enjoy the taste and
                stories that make Zani's special.
              </p>
              <ul className="blog-list simple-list">
                <li>How we build the perfect burger: heat, timing, and seasoning.</li>
                <li>Freshness first: daily-made sauces and buns toasted to order.</li>
                <li>Good vibes only: the tunes that set the mood for great meals.</li>
              </ul>
            </div>
          </Col>
        </Row>

        {/* Testimonials under the blog section */}
        <Row className="justify-content-center mt-4">
          <Col lg={{ span: 10 }}>
            <Testimonials reviews={reviews} intervalMs={5000} title="What our customers say" />
          </Col>
        </Row>
      </PageSection>
    </>
  );
}

export default Section4;