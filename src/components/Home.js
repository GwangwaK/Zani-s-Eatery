import React from 'react'
import "../styles/HomeStyle.css"
import Section from '../components/Section';
import ZaniHero from './assets/zani_f.jpeg';
import About from '../components/About';
import Menu from '../components/Menu';
import Blog from '../components/Blog';


export const Home = () => {
  return (
    <>
      {/* Home Section */}

  <Section
    itemImage={ZaniHero}
    itemTitle="Double Patty"
    itemSubtitle="With Golden Fries"
    itemDescription="Juicy beef patties with melted cheese, fresh lettuce, tomatoes, and our signature Zani's sauce, served with crispy golden fries."
    itemPrice="R74.99"
    itemRating={4.7}
    itemReviewsCount={128}
    itemReviews={[
      { text: "Best burger in town — juicy, flavorful, and perfectly crispy fries!", author: "Thando M." },
      { text: "Friendly service and the fries are next-level.", author: "Naledi K." },
      { text: "Double Patty is my go-to. Always fresh and tasty!", author: "Sibusiso R." },
      { text: "Value for money and great portions.", author: "Aisha B." },
    ]}
    itemReviewInterval={5000}
  />
      <About/>
      <Menu/>
      <Blog/>
      



 
    
    
    
    </>
  )
}

export default Home;

