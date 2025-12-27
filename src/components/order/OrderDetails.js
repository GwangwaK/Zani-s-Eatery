import React from 'react';
import { Row, Col, Form } from 'react-bootstrap';
import PageSection from '../PageSection';
import { useOrder } from '../../context/OrderContext';
import { useNavigate } from 'react-router-dom';

const stores = [
  { id: 'main', name: "Main Branch" },
  { id: 'city', name: "City Center" },
  { id: 'north', name: "Northside" },
];

const OrderDetails = () => {
  const navigate = useNavigate();
  const { orderType, store, setStore, address, setAddress, schedule, setSchedule } = useOrder();

  const proceed = () => {
    navigate('/menu');
  };

  return (
    <PageSection
      title={orderType === 'pickup' ? 'Choose Pickup Store' : 'Delivery Details'}
      subtitle={orderType === 'pickup' ? 'Select your nearest store.' : 'Enter your delivery address.'}
    >
      <Row className="justify-content-center">
        <Col lg={6} md={8}>
          <div className="menu-card p-4">
            {orderType === 'pickup' ? (
              <div>
                <Form.Group className="mb-3">
                  <Form.Label>Store</Form.Label>
                  <Form.Select
                    value={store || ''}
                    onChange={(e) => setStore(e.target.value)}
                    aria-label="Pickup store"
                  >
                    <option value="" disabled>Select a store…</option>
                    {stores.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </div>
            ) : (
              <div>
                <Form.Group className="mb-3">
                  <Form.Label>Street Address</Form.Label>
                  <Form.Control
                    type="text"
                    value={address.line1}
                    onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                    placeholder="e.g., 123 Flavor Street"
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Suburb</Form.Label>
                  <Form.Control
                    type="text"
                    value={address.suburb}
                    onChange={(e) => setAddress({ ...address, suburb: e.target.value })}
                    placeholder="e.g., Foodville"
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>City</Form.Label>
                  <Form.Control
                    type="text"
                    value={address.city}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                    placeholder="e.g., Cape Town"
                  />
                </Form.Group>
              </div>
            )}

            <Form.Group className="mb-3">
              <Form.Label>When</Form.Label>
              <div className="d-flex gap-2">
                <button
                  className={`btn ${schedule === 'asap' ? 'order_now' : 'view_menu'}`}
                  type="button"
                  onClick={() => setSchedule('asap')}
                >
                  ASAP
                </button>
                <button
                  className={`btn ${schedule === 'later' ? 'order_now' : 'view_menu'}`}
                  type="button"
                  onClick={() => setSchedule('later')}
                >
                  Later
                </button>
              </div>
            </Form.Group>

            <div className="d-flex justify-content-between">
              <button className="btn view_menu" type="button" onClick={() => navigate('/order')}>Back</button>
              <button className="btn order_now" type="button" onClick={proceed}>Go to Menu</button>
            </div>
          </div>
        </Col>
      </Row>
    </PageSection>
  );
};

export default OrderDetails;