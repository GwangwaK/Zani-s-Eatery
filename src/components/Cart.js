import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import '../styles/Menu.css';
import { useCart } from '../context/CartContext';

const CartItem = ({ id, image, title, price, qty, variantLabel, extrasLabels, increment, decrement, remove }) => {
  const subtotal = (price * qty).toFixed(2);
  return (
    <Col lg={6} md={12} className="mb-4">
      <div className="menu-card">
        <div className="menu-card-img-container">
          <img
            src={image}
            alt={title}
            className="menu-card-img"
            onError={(e) => { e.currentTarget.src = '/logo.jpg'; e.currentTarget.onerror = null; }}
          />
        </div>
        <div className="menu-card-body">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h5 className="menu-card-title">{title}</h5>
            <span className="menu-card-price">R{price.toFixed(2)}</span>
          </div>
          {(variantLabel || (extrasLabels && extrasLabels.length)) && (
            <div className="item-options mb-2" aria-label="Item options">
              {variantLabel && <span>Variant: {variantLabel}</span>}
              {variantLabel && (extrasLabels && extrasLabels.length) ? <span> • </span> : null}
              {(extrasLabels && extrasLabels.length) ? <span>Extras: {extrasLabels.join(', ')}</span> : null}
            </div>
          )}
          <div className="d-flex align-items-center gap-2 mb-2">
            <button className="menu-card-btn" onClick={() => decrement(id)}>-</button>
            <span className="menu-card-text">Qty: {qty}</span>
            <button className="menu-card-btn" onClick={() => increment(id)}>+</button>
          </div>
          <div className="d-flex justify-content-between align-items-center">
            <strong>Subtotal: R{subtotal}</strong>
            <button className="menu-card-btn" onClick={() => remove(id)}>Remove</button>
          </div>
        </div>
      </div>
    </Col>
  );
};

const Cart = () => {
  const { items, total, increment, decrement, removeItem } = useCart();
  const totalFormatted = total.toFixed(2);

  return (
    <section className="menu-section">
      <Container>
        <Row>
          <Col lg={{ span: 8, offset: 2 }} className="text-center mb-5">
            <h2 className="section-title">YOUR CART</h2>
            <div className="title-divider"></div>
            <p className="section-subtitle">Review your selection before checkout.</p>
          </Col>
        </Row>

        <Row className="gy-4">
          <Col lg={8} md={12}>
            {items.length === 0 ? (
              <div className="text-center">
                <p>Your cart is empty.</p>
                <Link to="/menu" className="btn view_menu">Browse Menu</Link>
              </div>
            ) : (
              <Row>
                {items.map((item) => (
                  <CartItem
                    key={item.id}
                    id={item.id}
                    image={item.image}
                    title={item.title}
                    price={item.price}
                    qty={item.qty}
                    variantLabel={item.variantLabel}
                    extrasLabels={item.extrasLabels}
                    increment={increment}
                    decrement={decrement}
                    remove={removeItem}
                  />
                ))}
              </Row>
            )}
          </Col>
          <Col lg={4} md={12}>
            <div className="menu-card cart-summary p-3">
              <h5 className="mb-3">Order Summary</h5>
              {items.length === 0 ? (
                <p>No items yet.</p>
              ) : (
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
              )}
              <div className="d-flex justify-content-between align-items-center mt-3">
                <strong>Total: R{totalFormatted}</strong>
                <div className="d-flex gap-2">
                  <Link to="/menu" className="btn view_menu">Continue</Link>
                  <Link to="/checkout" className="btn order_now">Checkout</Link>
                </div>
              </div>
            </div>
          </Col>
        </Row>
      </Container>
    </section>
  );
};

export default Cart;