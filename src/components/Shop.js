import React from 'react';
import { Row, Col } from 'react-bootstrap';
import PageSection from './PageSection';

const Shop = () => {
  return (
    <PageSection
      title="Shop"
      subtitle="Browse featured items and promotions."
    >
      <Row className="justify-content-center">
        <Col lg={8}>
          <div className="menu-card p-4 text-center">
            <p>Coming soon. Stay tuned for exclusive offers!</p>
          </div>
        </Col>
      </Row>
    </PageSection>
  );
};

export default Shop;