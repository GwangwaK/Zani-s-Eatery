import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import '../styles/PageSection.css';

const PageSection = ({ title, subtitle, children, center = true, variant = 'dark' }) => {
  const sectionClass = `page-section ${variant === 'light' ? 'page-section--light' : ''}`;
  return (
    <section className={sectionClass}>
      <Container>
        {title && (
          <Row>
            <Col lg={{ span: 8, offset: 2 }} className={`text-${center ? 'center' : 'start'} mb-5`}>
              <h2 className="section-title">{title}</h2>
              <div className="title-divider"></div>
              {subtitle && <p className="section-subtitle">{subtitle}</p>}
            </Col>
          </Row>
        )}
        {children}
      </Container>
    </section>
  );
};

export default PageSection;