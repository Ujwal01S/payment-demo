// src/components/OneTimeCheckout.tsx
import { useState, type FormEvent } from "react";

interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
}

const OneTimeCheckout = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>("");

  const product: Product = {
    id: "prod_123",
    name: "Premium Plan",
    price: 2500, // $25.00
    description: "One-time payment for premium features",
  };

  const handleCheckout = async (event: FormEvent) => {
    event.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      // Call your backend to create a checkout session
      const response = await fetch("/api/create-checkout-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId: product.id,
          quantity: 1,
          successUrl: `${window.location.origin}/success?session_id={CHECKOUT_SESSION_ID}`,
          cancelUrl: `${window.location.origin}/cancel`,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.url) {
        // Redirect to Stripe Checkout using the session URL
        window.location.href = data.url;
      } else if (data.sessionId) {
        // Fallback: If backend returns sessionId instead of URL
        window.location.href = `https://checkout.stripe.com/pay/${data.sessionId}`;
      } else {
        throw new Error("No checkout URL or session ID returned from server");
      }
    } catch (error) {
      console.error("Error:", error);
      setError("Failed to initiate checkout. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className='max-w-sm mx-auto p-6 bg-white rounded-lg shadow-lg'>
      <h2 className='text-2xl font-bold mb-4'>{product.name}</h2>
      <p className='text-gray-600 mb-4'>{product.description}</p>
      <p className='text-3xl font-bold mb-6'>
        ${(product.price / 100).toFixed(2)}
      </p>

      {error && (
        <div className='mb-4 p-3 bg-red-50 border border-red-200 rounded-lg'>
          <p className='text-red-600 text-sm'>{error}</p>
        </div>
      )}

      <form onSubmit={handleCheckout}>
        <button
          type='submit'
          disabled={isLoading}
          className='w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors'
        >
          {isLoading ? "Redirecting..." : "Buy Now"}
        </button>
      </form>

      <p className='text-xs text-gray-500 mt-3 text-center'>
        You will be redirected to Stripe to complete your payment
      </p>
    </div>
  );
};

export default OneTimeCheckout;
