import React from 'react';
import { Offcanvas, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import '../styles/Menu.css';

const CartDrawer = () => {
  const { drawerOpen, closeDrawer, items, total, increment, decrement, removeItem } = useCart();
  const totalFormatted = total.toFixed(2);

  return (
    <Offcanvas placement="end" show={drawerOpen} onHide={closeDrawer} backdrop>
      <Offcanvas.Header closeButton>
        <Offcanvas.Title>Your Cart</Offcanvas.Title>
      </Offcanvas.Header>
      <Offcanvas.Body>
        {items.length === 0 ? (
          <div className="text-center">
            <p>Your cart is empty.</p>
            <Link to="/menu" className="btn view_menu" onClick={closeDrawer}>Browse Menu</Link>
          </div>
        ) : (
          <div>
            <ul className="order-list mb-3">
              {items.map((item) => {
                const details = [item.variantLabel, ...(item.extrasLabels || [])].filter(Boolean);
                return (
                  <li key={item.id} className="drawer-item">
                    <div className="d-flex align-items-center gap-3">
                      <img
                        src={item.image || '/logo.jpg'}
                        alt={item.title}
                        className="drawer-thumb"
                        onError={(e) => { e.currentTarget.src = '/logo.jpg'; e.currentTarget.onerror = null; }}
                      />
                      <div className="flex-grow-1">
                        <div className="d-flex justify-content-between align-items-baseline">
                          <div>
                            <strong>{item.title}</strong>
                            {details.length ? <span className="d-block text-muted small">{details.join(', ')}</span> : null}
                          </div>
                          <span>R{(item.price * item.qty).toFixed(2)}</span>
                        </div>
                        <div className="d-flex align-items-center gap-2 mt-2">
                          <Button variant="outline-secondary" size="sm" onClick={() => decrement(item.id)}>-</Button>
                          <span>Qty: {item.qty}</span>
                          <Button variant="outline-secondary" size="sm" onClick={() => increment(item.id)}>+</Button>
                          <Button variant="outline-danger" size="sm" onClick={() => removeItem(item.id)}>Remove</Button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="d-flex justify-content-between align-items-center mt-2">
              <strong>Total: R{totalFormatted}</strong>
            </div>
            <div className="d-flex gap-2 mt-3">
              <Link to="/cart" className="btn view_menu" onClick={closeDrawer}>View Cart</Link>
              <Link to="/checkout" className="btn order_now" onClick={closeDrawer}>Checkout</Link>
            </div>
          </div>
        )}
      </Offcanvas.Body>
    </Offcanvas>
  );
};

export default CartDrawer;