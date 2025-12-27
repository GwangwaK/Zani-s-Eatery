import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import BrandLogo from './assets/logo.jpg';
import '../styles/Footer.css';

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="app-footer">
      <Container>
        <Row className="gy-4">
          <Col md={4} sm={12}>
            <div className="footer-brand d-flex align-items-center mb-3">
              <img src={BrandLogo} alt="Zani's Eatery" className="footer-logo me-2" />
              <span className="footer-brand-name">Zani's Eatery</span>
            </div>
            <p className="footer-text">
              Serving fresh, flavorful meals with love. Taste the difference and enjoy
              the finest bites in town.
            </p>
            <div className="footer-social d-flex gap-2 mt-2">
              <a href="https://facebook.com/zaniseatery" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="social-link">
                <i className="bi bi-facebook"></i>
              </a>
              <a href="https://www.bing.com/ck/a?!&&p=9fb63351b441a54c0d20b15f0e7ba5981916476e6fde5e39896e43014df50588JmltdHM9MTc2MjEyODAwMA&ptn=3&ver=2&hsh=4&fclid=2100d0f5-a11e-65ba-04a1-c6baa0d76400&psq=zani%27s+eatery+menu&u=a1aHR0cHM6Ly93d3cuaW5zdGFncmFtLmNvbS96YW5pX2VhdGVyeS8" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="social-link">
                <i className="bi bi-instagram"></i>
              </a>
              <a href="https://twitter.com/zaniseatery" target="_blank" rel="noopener noreferrer" aria-label="Twitter" className="social-link">
                <i className="bi bi-twitter-x"></i>
              </a>
            </div>
          </Col>

          <Col md={4} sm={12}>
            <h5 className="footer-title">Quick Links</h5>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about">About</Link></li>
              <li><Link to="/menu">Our Menu</Link></li>
              <li><Link to="/shop">Shop</Link></li>
              <li><Link to="/blog">Blog</Link></li>
              <li><Link to="/contact">Contact</Link></li>
              <li><Link to="/cart">Cart</Link></li>
              <li>
                <a href="https://www.bing.com/ck/a?!&&p=9fb63351b441a54c0d20b15f0e7ba5981916476e6fde5e39896e43014df50588JmltdHM9MTc2MjEyODAwMA&ptn=3&ver=2&hsh=4&fclid=2100d0f5-a11e-65ba-04a1-c6baa0d76400&psq=zani%27s+eatery+menu&u=a1aHR0cHM6Ly93d3cuaW5zdGFncmFtLmNvbS96YW5pX2VhdGVyeS8" target="_blank" rel="noopener noreferrer">
                  <i className="bi bi-instagram me-2"></i>Instagram
                </a>
              </li>
              <li>
                <a href="https://facebook.com/zaniseatery" target="_blank" rel="noopener noreferrer">
                  <i className="bi bi-facebook me-2"></i>Facebook
                </a>
              </li>
              <li>
                <a href="https://twitter.com/zaniseatery" target="_blank" rel="noopener noreferrer">
                  <i className="bi bi-twitter-x me-2"></i>Twitter
                </a>
              </li>
            </ul>
          </Col>

          <Col md={4} sm={12}>
            <h5 className="footer-title">Contact</h5>
            <ul className="footer-contact">
              <li>123 Flavor Street, Foodville</li>
              <li>Open: Mon–Sat, 10:00–21:00</li>
              <li>Phone: +27 00 000 0000</li>
              <li>Email: hello@zaniseatery.com</li>
            </ul>
            <Link to="/contact" className="btn view_menu mt-2">Get in Touch</Link>
          </Col>
        </Row>

        <div className="footer-divider" />

        <Row className="align-items-center">
          <Col md={6} sm={12}>
            <small className="footer-copy">© {year} Zani's Eatery. All rights reserved.</small>
          </Col>
          <Col md={6} sm={12} className="text-md-end mt-3 mt-md-0">
            <div className="footer-nav d-flex gap-3 justify-content-md-end">
              <Link to="/menu" className="footer-nav-link">Menu</Link>
              <Link to="/cart" className="footer-nav-link">Cart</Link>
              <Link to="/checkout" className="footer-nav-link">Checkout</Link>
            </div>
          </Col>
        </Row>
      </Container>
    </footer>
  );
};

export default Footer;
