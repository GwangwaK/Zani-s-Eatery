import React from "react";
import { Row, Col } from "react-bootstrap";
import { Link } from "react-router-dom";
import PageSection from './PageSection';

// Mock Data Cards
//const mockData = [
  // {
  //   image: Pizza,
  //   title: "Original",
  //   paragraph: `Porta semper lacus cursus, feugiat primis ultrice a ligula risus auctor an tempus feugiat dolor lacinia cubilia curae integer orci congue and metus integer primis in integer metus`,
  // },
  // {
  //   image: Salad,
  //   title: "Qualty Foods",
  //   paragraph: `Porta semper lacus cursus, feugiat primis ultrice a ligula risus auctor an tempus feugiat dolor lacinia cubilia curae integer orci congue and metus integer primis in integer metus`,
  // },
  // {
  //   image: Delivery,
  //   title: "Fastest Delivery",
  //   paragraph: `Porta semper lacus cursus, feugiat primis ultrice a ligula risus auctor an tempus feugiat dolor lacinia cubilia curae integer orci congue and metus integer primis in integer metus`,
  // },
  // // Add more mock data objects as needed
//];

function About() {
  return (
    <PageSection
      title="About Zani's Eatery"
      subtitle="We craft memorable meals and moments — welcome to the family."
    >
      <Row>
        <Col lg={{ span: 8, offset: 2 }}>
          <div className="menu-card p-4">
            <p>
              At Zani's, we believe food is an adventure. From our signature
              dishes to seasonal surprises, every recipe is a journey designed
              to delight your senses. Pair that with our warm, welcoming
              atmosphere, and you’ve got the perfect recipe for a great time.
            </p>
            <p>
              So come on in, pull up a chair, and let’s make some memories
              together. At Zani's Eatery, you’re not just a guest — you’re
              family. Eat well. Laugh often.
            </p>
            <div className="mt-2">
              <Link to="/menu" className="btn order_now">Explore Full Menu</Link>
            </div>
          </div>
        </Col>
      </Row>
    </PageSection>
  );
}

export default About;