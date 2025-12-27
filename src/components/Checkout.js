import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import '../styles/Menu.css';

const Checkout = () => {
  const { items, total } = useCart();
  const navigate = useNavigate();
  const totalFormatted = total.toFixed(2);

  const handleProceedToPayment = () => {
    navigate('/payment');
  };

  return (
    <section className="menu-section">
      <Container>
        <Row>
          <Col lg={{ span: 8, offset: 2 }} className="text-center mb-5">
            <h2 className="section-title">CHECKOUT</h2>
            <div className="title-divider"></div>
            <p className="section-subtitle">Confirm your order and complete your purchase.</p>
          </Col>
        </Row>

        <Row className="justify-content-center">
          <Col lg={{ span: 8 }}>
            {items.length === 0 ? (
              <p>Your cart is empty.</p>
            ) : (
              <div className="menu-card p-3">
                <h5 className="mb-3">Order Summary</h5>
                <ul className="order-list">
                  {items.map((item) => {
                    const details = [item.variantLabel, ...(item.extrasLabels || [])].filter(Boolean);
                    return (
                      <li key={item.id} className="d-flex justify-content-between align-items-baseline">
                        <span>
                          {item.title}
                          {details.length ? ` (${details.join(', ')})` : ''}
                          {` × ${item.qty}`}
                        </span>
                        <strong>R{(item.price * item.qty).toFixed(2)}</strong>
                      </li>
                    );
                  })}
                </ul>
                <div className="d-flex justify-content-between align-items-center mt-3">
                  <strong>Total: R{totalFormatted}</strong>
                  <button className="btn order_now" onClick={handleProceedToPayment}>Proceed to Payment</button>
                </div>
              </div>
            )}
          </Col>
        </Row>
      </Container>
    </section>
  );
};

export default Checkout;