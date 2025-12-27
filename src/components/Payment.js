import React, { useState, useEffect } from 'react';
import { Row, Col, Form, Button, Alert } from 'react-bootstrap';
import PageSection from './PageSection';
import { useCart } from '../context/CartContext';
import { useOrder } from '../context/OrderContext';
import '../styles/Payment.css';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import StripeBuyButton from './StripeBuyButton';

// Centralized API base URL for backend integration, ingress-friendly
const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
const hostname = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
const port = typeof window !== 'undefined' ? window.location.port : '3000';
const baseOverride = (typeof window !== 'undefined' && window.__ENV && window.__ENV.API_BASE_URL) || process.env.REACT_APP_API_URL;
const API_BASE = baseOverride
  ? (baseOverride.startsWith('http') ? baseOverride : `${origin.replace(/\/$/, '')}${baseOverride}`)
  : (port === '3000' ? `http://${hostname}:8000/api` : `${origin}/api`);

const storeMap = {
  main: 'Main Branch',
  city: 'City Center',
  north: 'Northside',
};

const PaymentForm = ({ hasStripeKey }) => {
  const { items, total, clearCart } = useCart();
  const { orderType, address: orderAddress, store: orderStore, schedule } = useOrder();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState('delivery'); // delivery | collection
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [scheduledTime, setScheduledTime] = useState(''); // ISO string from datetime-local
  const [notes, setNotes] = useState('');
  const [selectedMethod, setSelectedMethod] = useState(hasStripeKey ? 'card' : 'cash'); // card | eft | cash
  const [processing, setProcessing] = useState(false);
  const [paid, setPaid] = useState(false);
  const [error, setError] = useState('');
  const [orderId, setOrderId] = useState(null);
  const [orderError, setOrderError] = useState('');
  const stripe = useStripe();
  const elements = useElements();

  const totalFormatted = total.toFixed(2);

  // Prefill from OrderContext (Debonairs-style order flow)
  useEffect(() => {
    if (orderType === 'pickup') {
      setDeliveryMethod('collection');
    } else if (orderType === 'delivery') {
      setDeliveryMethod('delivery');
    }
    if (orderAddress) {
      setAddressLine1(orderAddress.line1 || '');
      setAddressLine2(orderAddress.suburb || '');
      setCity(orderAddress.city || '');
    }
  }, [orderType, orderAddress]);

  const validate = () => {
    if (!name.trim() || !email.trim()) {
      return 'Please enter your name and email.';
    }
    if (!phone.trim()) {
      return 'Please enter your contact phone number.';
    }
    if (deliveryMethod === 'delivery') {
      if (!addressLine1.trim() || !city.trim() || !postalCode.trim()) {
        return 'Please fill in delivery address: Street, City, and Postal Code.';
      }
    }
    if (schedule === 'later' && !scheduledTime) {
      return 'Please choose a scheduled time for "Later".';
    }
    // Card validation handled by Stripe Elements
    return '';
  };

  const handlePay = async (e) => {
    e.preventDefault();
    const v = validate();
    if (v) {
      setError(v);
      return;
    }
    setError('');
    setOrderError('');
    setProcessing(true);

    // Track PaymentIntent ID across branches
    let paymentIntentId = null;

    // Prepare items for backend; support variants/extras
    const validItems = items
      .map((it) => {
        const pid = typeof it.productId === 'number' ? it.productId : ( /^\d+$/.test(String(it.id)) ? parseInt(it.id, 10) : null );
        if (!pid) return null;
        const variant_id = typeof it.variantId === 'number' ? it.variantId : null;
        const extras_ids = Array.isArray(it.extrasIds) ? it.extrasIds.filter((n) => typeof n === 'number') : [];
        return { product_id: pid, variant_id, extras_ids, quantity: it.qty };
      })
      .filter(Boolean);
    if (!validItems.length) {
      setProcessing(false);
      setOrderError('Your cart items are not from backend products. Please add items from Menu again.');
      return;
    }

    try {
      // If paying by card, create PI and confirm via Stripe Elements
      if (selectedMethod === 'card') {
        const piRes = await fetch(`${API_BASE}/create-payment-intent/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({ items: validItems }),
        });
        if (!piRes.ok) {
          let msg = `Payment Intent HTTP ${piRes.status}`;
          try {
            const data = await piRes.json();
            msg = data.error || msg;
          } catch {
            const txt = await piRes.text();
            msg = txt || msg;
          }
          if (/Stripe not configured/i.test(msg)) {
            throw new Error('Card payments are not configured on the server. Please try Cash/EFT or contact support.');
          }
          throw new Error(msg);
        }
        const { clientSecret, id } = await piRes.json();
        paymentIntentId = id || null;

        if (!stripe || !elements) {
          throw new Error('Stripe is not ready.');
        }
        const cardElement = elements.getElement(CardElement);
        const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
          payment_method: { card: cardElement, billing_details: { name, email } },
        });
        if (stripeError) {
          throw new Error(stripeError.message || 'Card was declined. Please check details or try another card.');
        }
        if (!paymentIntent || paymentIntent.status !== 'succeeded') {
          throw new Error('Payment not completed.');
        }
      }

      // Create order (for card after success; for cash/EFT directly)
      const orderRes = await fetch(`${API_BASE}/orders/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          customer_name: name,
          customer_email: email,
          phone,
          delivery_method: deliveryMethod,
          address_line1: addressLine1,
          address_line2: addressLine2,
          city,
          postal_code: postalCode,
          scheduled_time: scheduledTime || null,
          schedule_choice: schedule || 'asap',
          collection_store: deliveryMethod === 'collection' ? (orderStore || null) : null,
          notes,
          items: validItems,
          stripe_payment_intent_id: paymentIntentId,
        }),
      });
      if (!orderRes.ok) {
        const txt = await orderRes.text();
        throw new Error(txt || `Order HTTP ${orderRes.status}`);
      }
      const orderData = await orderRes.json();
      setOrderId(orderData.id);
      setPaid(true);
      clearCart();
    } catch (err) {
      console.error('Payment/order failed:', err);
      setOrderError(err.message || 'Payment failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <PageSection title="Payment" subtitle="Securely complete your order." variant="light">
      {items.length === 0 && !paid ? (
        <Row className="justify-content-center">
          <Col lg={{ span: 8 }}>
            <Alert variant="info">Your cart is empty. Add items before paying.</Alert>
          </Col>
        </Row>
      ) : (
        <Row className="gy-4">
          <Col lg={7}>
            <div className="menu-card p-4 payment-card">
              {!paid ? (
                <>
                  <div className="mb-3 p-3 border rounded bg-light">
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <strong>{deliveryMethod === 'collection' ? 'Pickup' : 'Delivery'}</strong>
                        <div className="small text-muted">
                          {deliveryMethod === 'collection'
                            ? (storeMap[orderStore] || 'Selected store')
                            : [addressLine1, addressLine2, city].filter(Boolean).join(', ') || 'Delivery address'}
                        </div>
                        <div className="small text-muted">{schedule === 'later' ? 'Scheduled: Later' : 'Scheduled: ASAP'}</div>
                      </div>
                      <a href="/order/details" className="small">Change</a>
                    </div>
                  </div>
                  <h5 className="mb-3">Billing Details</h5>
                  <div className="mb-3">
                    <div className="method-tiles">
                      <button
                        type="button"
                        className={`method-tile ${deliveryMethod === 'delivery' ? 'active' : ''}`}
                        onClick={() => setDeliveryMethod('delivery')}
                        aria-pressed={deliveryMethod === 'delivery'}
                      >
                        <span className="method-icon" aria-hidden="true"><i className="bi bi-truck"></i></span>
                        <span className="method-label">Delivery</span>
                      </button>
                      <button
                        type="button"
                        className={`method-tile ${deliveryMethod === 'collection' ? 'active' : ''}`}
                        onClick={() => setDeliveryMethod('collection')}
                        aria-pressed={deliveryMethod === 'collection'}
                      >
                        <span className="method-icon" aria-hidden="true"><i className="bi bi-shop"></i></span>
                        <span className="method-label">Collection</span>
                      </button>
                    </div>
                    <small className="text-muted d-block mt-2">Choose how you would like to receive your order.</small>
                  </div>
                  <div className="payment-methods mb-3">
                    <div className="method-tiles">
                      <button
                        type="button"
                        className={`method-tile ${selectedMethod === 'card' ? 'active' : ''}`}
                        onClick={() => setSelectedMethod('card')}
                        disabled={!hasStripeKey}
                        aria-pressed={selectedMethod === 'card'}
                      >
                        <span className="method-icon" aria-hidden="true"><i className="bi bi-credit-card"></i></span>
                        <span className="method-label">Card</span>
                      </button>
                      <button
                        type="button"
                        className={`method-tile ${selectedMethod === 'eft' ? 'active' : ''}`}
                        onClick={() => setSelectedMethod('eft')}
                        aria-pressed={selectedMethod === 'eft'}
                      >
                        <span className="method-icon" aria-hidden="true"><i className="bi bi-bank"></i></span>
                        <span className="method-label">Instant EFT</span>
                      </button>
                      <button
                        type="button"
                        className={`method-tile ${selectedMethod === 'cash' ? 'active' : ''}`}
                        onClick={() => setSelectedMethod('cash')}
                        aria-pressed={selectedMethod === 'cash'}
                      >
                        <span className="method-icon" aria-hidden="true"><i className="bi bi-cash-stack"></i></span>
                        <span className="method-label">Cash</span>
                      </button>
                    </div>
                    <small className="text-muted d-block mt-2">
                      Select your preferred payment method.
                    </small>
                  </div>
                  <Form onSubmit={handlePay}>
                    {error && <Alert variant="danger" className="mb-3">{error}</Alert>}
                    {orderError && <Alert variant="danger" className="mb-3">{orderError}</Alert>}
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3" controlId="name">
                          <Form.Label>Name</Form.Label>
                          <Form.Control type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3" controlId="email">
                          <Form.Label>Email</Form.Label>
                          <Form.Control type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3" controlId="phone">
                          <Form.Label>Phone</Form.Label>
                          <Form.Control type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="e.g. 082 123 4567" />
                        </Form.Group>
                      </Col>
                    </Row>
                    {deliveryMethod === 'delivery' && (
                      <>
                        <h6 className="mt-2">Delivery Address</h6>
                        <Row>
                          <Col md={12}>
                            <Form.Group className="mb-3" controlId="address1">
                              <Form.Label>Street Address</Form.Label>
                              <Form.Control type="text" value={addressLine1} onChange={(e) => setAddressLine1(e.target.value)} placeholder="Street and number" />
                            </Form.Group>
                          </Col>
                          <Col md={12}>
                            <Form.Group className="mb-3" controlId="address2">
                              <Form.Label>Apartment, suite, etc. (optional)</Form.Label>
                              <Form.Control type="text" value={addressLine2} onChange={(e) => setAddressLine2(e.target.value)} placeholder="Optional" />
                            </Form.Group>
                          </Col>
                          <Col md={6}>
                            <Form.Group className="mb-3" controlId="city">
                              <Form.Label>City</Form.Label>
                              <Form.Control type="text" value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" />
                            </Form.Group>
                          </Col>
                          <Col md={6}>
                            <Form.Group className="mb-3" controlId="postal">
                              <Form.Label>Postal Code</Form.Label>
                              <Form.Control type="text" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} placeholder="e.g. 8001" />
                            </Form.Group>
                          </Col>
                        </Row>
                      </>
                    )}
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3" controlId="scheduledTime">
                          <Form.Label>Schedule (optional)</Form.Label>
                          <Form.Control type="datetime-local" value={scheduledTime} onChange={(e) => setScheduledTime(e.target.value)} disabled={schedule !== 'later'} />
                          {schedule !== 'later' && (
                            <small className="text-muted d-block">ASAP selected in Order Details. Change to "Later" to pick a time.</small>
                          )}
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3" controlId="notes">
                          <Form.Label>Notes (optional)</Form.Label>
                          <Form.Control as="textarea" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Gate code, ring bell, extra napkins…" />
                        </Form.Group>
                      </Col>
                    </Row>
                    {selectedMethod === 'card' && (
                      <>
                        {!hasStripeKey && (
                          <Alert variant="warning" className="mb-2">Card payments are disabled: missing Stripe publishable key.</Alert>
                        )}
                        {/* In-app card form was moved under the Buy Button in the summary column */}
                      </>
                    )}
                    {selectedMethod === 'eft' && (
                      <Alert variant="secondary" className="mt-2">
                        You will be redirected to your bank for Instant EFT. Ensure your banking app is ready.
                      </Alert>
                    )}
                    {selectedMethod === 'cash' && (
                      <Alert variant="secondary" className="mt-2">
                        Pay with cash upon delivery or collection. Please have the exact amount ready.
                      </Alert>
                    )}
                    <div className="d-flex justify-content-end">
                      <Button type="submit" className="btn order_now" disabled={processing || ((selectedMethod==='card') && (!stripe || !hasStripeKey))}>
                        {processing
                          ? 'Processing…'
                          : selectedMethod === 'card'
                            ? 'Pay Now'
                            : selectedMethod === 'eft'
                              ? 'Pay via EFT'
                              : 'Confirm Order'}
                      </Button>
                    </div>
                  </Form>
                </>
              ) : (
                <>
                  <Alert variant="success" className="mb-3">
                    Payment successful! Your order is confirmed.
                  </Alert>
                  {orderId && (
                    <p className="mb-2">Order reference: #{orderId}</p>
                  )}
                  <h6 className="mb-2">Thank you, {name}.</h6>
                  <p className="mb-0">A receipt has been sent to {email} (demo).</p>
                </>
              )}
            </div>
          </Col>
          <Col lg={5}>
            <div className="menu-card p-4 cart-summary">
              <h5 className="mb-3">Order Summary</h5>
              <ul className="payment-list">
                {items.map((item) => {
                  const details = [item.variantLabel, ...(item.extrasLabels || [])].filter(Boolean);
                  return (
                    <li key={item.id} className="d-flex justify-content-between">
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
                <strong>Total</strong>
                <strong>R{totalFormatted}</strong>
              </div>
              <div className="mt-2">
                <small className="text-muted">Selected: {selectedMethod === 'card' ? 'Card' : selectedMethod === 'eft' ? 'Instant EFT' : 'Cash'}</small>
              </div>
              {selectedMethod === 'card' && (
                <>
                  <h6 className="mb-2">Stripe Buy Button</h6>
                  <small className="text-muted d-block mb-2">
                    Quick checkout powered by Stripe.
                  </small>
                  <StripeBuyButton
                    buyButtonId={"buy_btn_1SREFkCtPLwhyziVDLOTu1w7"}
                    publishableKey={"pk_test_51SR91zCtPLwhyziVFo0pxa34KQPlzz3DnQk6xUyUdbvLgPBqFZEVfTKWBLRCpUUtHePxGPcBjrK54rLCf43SYBCl00LcALpqpI"}
                  />
                  <small className="text-muted d-block mt-2">
                    Note: Buy Button checkout may not create an order record here unless webhooks are configured.
                  </small>
                  <hr className="my-4" />
                  <h6 className="mb-2">Card Details</h6>
                  <small className="text-muted d-block mb-2">
                    Enter your card below to pay securely via Stripe.
                  </small>
                  <div className="form-control p-2">
                    <CardElement options={{ hidePostalCode: true }} />
                  </div>
                  <small className="text-muted d-block mt-2">Use test card 4242 4242 4242 4242, any future expiry, any CVC.</small>
                </>
              )}
            </div>
          </Col>
        </Row>
      )}
    </PageSection>
  );
};

  const Payment = () => {
  // Fetch Stripe publishable key from backend and initialize Stripe
  const [publishableKey, setPublishableKey] = useState('');
  const [stripePromise, setStripePromise] = useState(null);
  const hasStripeKey = !!publishableKey;

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        let key = '';
        // Prefer frontend env key to avoid network errors if not configured
        if (process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY) {
          key = process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY;
        }

        // Only call backend if explicitly enabled via env flag
        if (!key && process.env.REACT_APP_USE_SERVER_STRIPE_CONFIG === 'true') {
      const res = await fetch(`${API_BASE}/stripe-config/`, { mode: 'cors', headers: { Accept: 'application/json' } });
          if (res.ok) {
            const data = await res.json();
            key = data.publishableKey || '';
          }
        }

        if (key && mounted) {
          setPublishableKey(key);
          setStripePromise(loadStripe(key));
        }
      } catch (_) {
        // Silent fallback: do not initialize Stripe if no key
      }
    })();
    return () => { mounted = false; };
  }, []);

  return (
    <Elements stripe={stripePromise}>
      <PaymentForm hasStripeKey={hasStripeKey} />
    </Elements>
  );
};

export default Payment;