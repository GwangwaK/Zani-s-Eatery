import React, { useEffect, useState } from 'react';

// Lightweight wrapper to load Stripe Buy Button and render the web component
const StripeBuyButton = ({ buyButtonId, publishableKey, className }) => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const scriptSrc = 'https://js.stripe.com/v3/buy-button.js';

    // If script already present, mark ready
    let existing = document.querySelector(`script[src="${scriptSrc}"]`);
    if (existing) {
      setReady(true);
      return;
    }

    const script = document.createElement('script');
    script.src = scriptSrc;
    script.async = true;
    script.onload = () => setReady(true);
    script.onerror = () => setReady(false);
    document.body.appendChild(script);

    return () => {
      // Keep script cached; no cleanup to avoid reload flicker
    };
  }, []);

  // Render Stripe's custom element once script is loaded
  return ready ? (
    <div className={className || ''}>
      {/* eslint-disable-next-line react/no-unknown-property */}
      <stripe-buy-button
        buy-button-id={buyButtonId}
        publishable-key={publishableKey}
      ></stripe-buy-button>
    </div>
  ) : null;
};

export default StripeBuyButton;