import React from 'react';
import { Row, Col } from 'react-bootstrap';
import PageSection from '../PageSection';
import { useNavigate } from 'react-router-dom';
import { useOrder } from '../../context/OrderContext';

const OrderStart = () => {
  const navigate = useNavigate();
  const { setOrderType, resetOrder } = useOrder();

  const choose = (type) => {
    resetOrder();
    setOrderType(type);
    navigate('/order/details');
  };

  return (
    <PageSection
      title="Start Your Order"
      subtitle="Choose how you'd like to get your meal."
    >
      <Row className="justify-content-center">
        <Col lg={6} md={8} className="text-center">
          <div className="menu-card p-4">
            <p className="mb-4">Select an option to continue:</p>
            <div className="d-flex flex-column flex-sm-row gap-3 justify-content-center">
              <button className="btn order_now" onClick={() => choose('delivery')}>Delivery</button>
              <button className="btn view_menu" onClick={() => choose('pickup')}>Pickup</button>
            </div>
            <p className="mt-3 text-muted">You can change this later in checkout.</p>
          </div>
        </Col>
      </Row>
    </PageSection>
  );
};

export default OrderStart;