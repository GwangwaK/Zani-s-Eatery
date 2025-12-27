import React from 'react';
import { Row, Col } from 'react-bootstrap';
import PageSection from './PageSection';

const Contact = () => {
  return (
    <PageSection
      title="Contact Us"
      subtitle="We’d love to hear from you — reach out anytime."
    >
      <Row className="justify-content-center">
        <Col lg={6} md={8}>
          <div className="menu-card p-4">
            <form>
              <div className="mb-3">
                <label className="form-label">Name</label>
                <input type="text" className="form-control" placeholder="Your name" />
              </div>
              <div className="mb-3">
                <label className="form-label">Email</label>
                <input type="email" className="form-control" placeholder="you@example.com" />
              </div>
              <div className="mb-3">
                <label className="form-label">Message</label>
                <textarea className="form-control" rows="4" placeholder="How can we help?" />
              </div>
              <button type="button" className="btn order_now">Send Message</button>
            </form>
          </div>
        </Col>
        <Col lg={4} md={8} className="mt-4 mt-lg-0">
          <div className="menu-card p-4">
            <h5 className="mb-3">Find Us</h5>
            <ul className="simple-list">
              <li>123 Flavor Street, Foodville</li>
              <li>Mon–Sat, 10:00–21:00</li>
              <li>+27 00 000 0000</li>
              <li>hello@zaniseatery.com</li>
            </ul>
          </div>
        </Col>
      </Row>
    </PageSection>
  );
};

export default Contact;