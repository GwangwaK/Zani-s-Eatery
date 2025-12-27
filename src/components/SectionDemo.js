import React from "react";
import { HeroSection } from "./Section";
import PageSection from './PageSection';

const SectionDemo = () => {
  const demoData = {
    itemImage: "https://via.placeholder.com/700x400?text=Delicious+Food",
    itemTitle: "Spicy Chicken Burger",
    itemPrice: "$12.99",
    itemSubtitle: "A fiery delight for your taste buds",
    itemDescription:
      "Our signature spicy chicken burger, made with 100% premium chicken breast, fresh lettuce, ripe tomatoes, and our secret spicy sauce, all served on a toasted brioche bun.",
    itemRating: 4.5,
  };

  return (
    <>
      <PageSection
        title="Section Demo"
        subtitle="Preview of the hero section component."
      >
        <div className="menu-card p-3">
          <HeroSection {...demoData} />
        </div>
      </PageSection>
    </>
  );
};

export default SectionDemo;
