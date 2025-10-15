// src/components/PaymentSuccess.tsx
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  //   @typescript-eslint/no-explicit-any
  const [sessionDetails, setSessionDetails] = useState<any>(null);
  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    if (sessionId) {
      // Fetch session details from your backend
      fetch(`/api/checkout-session?sessionId=${sessionId}`)
        .then((res) => res.json())
        .then((data) => setSessionDetails(data))
        .catch(console.error);
    }
  }, [sessionId]);

  return (
    <div className='max-w-2xl mx-auto p-6 text-center'>
      <div className='bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-6'>
        <h1 className='text-2xl font-bold mb-2'>Payment Successful!</h1>
        <p>Thank you for your purchase.</p>
      </div>

      {sessionDetails && (
        <div className='bg-white rounded-lg shadow-md p-6'>
          <h2 className='text-xl font-semibold mb-4'>Order Details</h2>
          <p>Amount: ${(sessionDetails.amount_total / 100).toFixed(2)}</p>
          <p>Email: {sessionDetails.customer_details?.email}</p>
          <p>Order ID: {sessionDetails.id}</p>
        </div>
      )}

      <button
        onClick={() => (window.location.href = "/")}
        className='mt-6 bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700'
      >
        Return Home
      </button>
    </div>
  );
};

export default PaymentSuccess;
