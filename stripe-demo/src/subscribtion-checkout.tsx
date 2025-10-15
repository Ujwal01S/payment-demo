// src/components/SubscriptionCheckout.tsx
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  useStripe,
  useElements,
  PaymentElement,
} from "@stripe/react-stripe-js";
import { useState, type FormEvent, useEffect } from "react";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

interface Plan {
  id: string;
  name: string;
  price: number;
  interval: "month" | "year";
  features: string[];
}

const SubscriptionForm = () => {
  const stripe = useStripe();
  const elements = useElements();
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [clientSecret, setClientSecret] = useState<string>("");
  const [selectedPlan, setSelectedPlan] = useState<string>("plan_monthly");

  const plans: Plan[] = [
    {
      id: "price_monthly_123",
      name: "Monthly",
      price: 999,
      interval: "month",
      features: ["Feature 1", "Feature 2", "Feature 3"],
    },
    {
      id: "price_yearly_456",
      name: "Yearly",
      price: 9990,
      interval: "year",
      features: ["All Monthly Features", "Bonus Feature", "Priority Support"],
    },
  ];

  useEffect(() => {
    // Create subscription when plan changes
    if (selectedPlan) {
      createSubscription();
    }
  }, [selectedPlan]);

  const createSubscription = async () => {
    try {
      const response = await fetch("/api/create-subscription", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          priceId: selectedPlan,
        }),
      });

      const { clientSecret } = await response.json();
      setClientSecret(clientSecret);
    } catch (error) {
      console.log(error);
      setErrorMessage("Failed to create subscription");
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
      elements: elements,
      confirmParams: {
        return_url: `${window.location.origin}/success`,
      },
    });

    if (error) {
      setErrorMessage(error.message || "Payment failed");
    }

    setIsLoading(false);
  };

  if (!clientSecret) {
    return <div>Loading...</div>;
  }

  return (
    <div className='max-w-4xl mx-auto p-6'>
      <h1 className='text-3xl font-bold text-center mb-8'>Choose Your Plan</h1>

      <form onSubmit={handleSubmit}>
        <div className='grid grid-cols-1 md:grid-cols-2 gap-6 mb-8'>
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`border-2 rounded-lg p-6 cursor-pointer transition-all ${
                selectedPlan === plan.id
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200"
              }`}
              onClick={() => setSelectedPlan(plan.id)}
            >
              <div className='flex justify-between items-start mb-4'>
                <h3 className='text-xl font-semibold'>{plan.name}</h3>
                <input
                  type='radio'
                  name='plan'
                  value={plan.id}
                  checked={selectedPlan === plan.id}
                  onChange={() => setSelectedPlan(plan.id)}
                  className='mt-1'
                />
              </div>

              <p className='text-2xl font-bold mb-4'>
                ${(plan.price / 100).toFixed(2)}
                <span className='text-sm text-gray-600 font-normal'>
                  /{plan.interval}
                </span>
              </p>

              <ul className='space-y-2 mb-6'>
                {plan.features.map((feature, index) => (
                  <li key={index} className='flex items-center'>
                    <span className='text-green-500 mr-2'>✓</span>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className='bg-white p-6 rounded-lg shadow-md mb-6'>
          <PaymentElement />
        </div>

        {errorMessage && (
          <div className='text-red-500 mb-4 p-3 bg-red-50 rounded'>
            {errorMessage}
          </div>
        )}

        <button
          type='submit'
          disabled={!stripe || isLoading}
          className='w-full bg-purple-600 text-white py-3 px-4 rounded-lg hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors'
        >
          {isLoading ? "Processing..." : `Subscribe Now`}
        </button>
      </form>
    </div>
  );
};

const SubscriptionCheckout = () => {
  const [clientSecret] = useState<string>("");

  // Options for Elements
  const options = {
    clientSecret,
    appearance: {
      theme: "stripe" as const,
    },
  };

  return (
    <>
      {clientSecret ? (
        <Elements stripe={stripePromise} options={options}>
          <SubscriptionForm />
        </Elements>
      ) : (
        <div>Loading payment form...</div>
      )}
    </>
  );
};

export default SubscriptionCheckout;
