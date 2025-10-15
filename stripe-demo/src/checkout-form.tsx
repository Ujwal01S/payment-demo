// src/components/StripeCheckout.tsx
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  useStripe,
  useElements,
  PaymentElement,
} from "@stripe/react-stripe-js";
import { type FormEvent, useState } from "react";

const stripePromise = loadStripe(import.meta.env.REACT_APP_STRIPE_PUBLISH_KEY);

// Checkout Form Component
const CheckoutForm = () => {
  const stripe = useStripe();
  const elements = useElements();
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [clientSecret, setClientSecret] = useState("");

  // Create Payment Intent when component mounts
  useState(() => {
    createPaymentIntent();
  });

  const createPaymentIntent = async () => {
    try {
      // In a real app, this would call your backend API
      const response = await fetch("/api/create-payment-intent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: 2000, // $20.00 in cents
          currency: "usd",
        }),
      });

      const { clientSecret } = await response.json();
      setClientSecret(clientSecret);
    } catch (error) {
      console.log(error);
      setErrorMessage("Failed to create payment intent");
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsLoading(true);
    setErrorMessage("");

    const { error } = await stripe.confirmPayment({
      elements: elements!,
      confirmParams: {
        return_url: `${window.location.origin}/payment-success`,
      },
      redirect: "if_required",
    });

    if (error) {
      setErrorMessage(error.message || "An error occurred");
    }

    setIsLoading(false);
  };

  if (!clientSecret) {
    return <div>Loading...</div>;
  }

  return (
    <form
      onSubmit={handleSubmit}
      className='max-w-md mx-auto p-6 bg-white rounded-lg shadow-md'
    >
      <h2 className='text-2xl font-bold mb-6'>Complete Your Payment</h2>

      <div className='mb-4'>
        <PaymentElement />
      </div>

      {errorMessage && (
        <div className='text-red-500 mb-4 p-2 bg-red-50 rounded'>
          {errorMessage}
        </div>
      )}

      <button
        type='submit'
        disabled={!stripe || isLoading}
        className='w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed'
      >
        {isLoading ? "Processing..." : "Pay $20.00"}
      </button>
    </form>
  );
};

// Main Checkout Component
const StripeCheckout = () => {
  // const [clientSecret, setClientSecret] = useState("");

  // Mock client secret for demo (in real app, get this from your backend)
  const options = {
    clientSecret: "pi_3ABC123DEF456_secret_789ghi", // This would come from your backend
    appearance: {
      theme: "stripe" as const,
      variables: {
        colorPrimary: "#0570de",
      },
    },
  };

  return (
    <Elements stripe={stripePromise} options={options}>
      <CheckoutForm />
    </Elements>
  );
};

export default StripeCheckout;
