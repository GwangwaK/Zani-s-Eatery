import React, { useContext, useState, useEffect } from 'react';
import { Container, Nav, Navbar } from 'react-bootstrap';
import '../styles/HeaderStyle.css';
import { Link } from 'react-router-dom';
import BrandLogo from './assets/logo.jpg';
import { useCart } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';

const NavbarComponent = () => {
  const [nav, setNav] = useState(false);

  // Handle scroll event
  const changeValueOnScroll = () => {
    const scrollValue = document?.documentElement?.scrollTop;
    scrollValue > 100 ? setNav(true) : setNav(false);
  };

  // Add and clean up the scroll event listener
  useEffect(() => {
    window.addEventListener('scroll', changeValueOnScroll);
    return () => {
      window.removeEventListener('scroll', changeValueOnScroll);
    };
  }, []);

  const { count } = useCart();
  const { user, logout } = useContext(AuthContext);

  return (
    <header>
      <Navbar collapseOnSelect expand="lg" className={nav ? 'sticky' : ''}>
        <Container>
          <Navbar.Brand as={Link} to="/" className="logo">
            <img src={BrandLogo} alt="Zani's Eatery" className="img-fluid" />
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="responsive-navbar-nav" />
          <Navbar.Collapse id="responsive-navbar-nav">
            <Nav className="ms-auto">
              <Nav.Link as={Link} to="/">
                Home
              </Nav.Link>
              <Nav.Link as={Link} to="/about">
                About
              </Nav.Link>
              <Nav.Link as={Link} to="/menu">
                Our Menu
              </Nav.Link>
              <Nav.Link as={Link} to="/order">
                Order Now
              </Nav.Link>
              <Nav.Link as={Link} to="/shop">
                Shop
              </Nav.Link>
              <Nav.Link as={Link} to="/blog">
                Blog
              </Nav.Link>
              <Nav.Link as={Link} to="/contact">
                Contact Us
              </Nav.Link>
              <Nav.Link as={Link} to="/cart">
                <div className="cart">
                  <i className="bi bi-bag fs-5"></i>
                  <em className="roundpoint">{count}</em>
                </div>
              </Nav.Link>
              {user ? (
                <>
                  <Nav.Link as={Link} to="#" onClick={logout}>
                    Logout ({user.username})
                  </Nav.Link>
                </>
              ) : (
                <>
                  <Nav.Link as={Link} to="/login">Login</Nav.Link>
                  <Nav.Link as={Link} to="/register">Register</Nav.Link>
                </>
              )}
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
    </header>
  );
};

export default NavbarComponent;