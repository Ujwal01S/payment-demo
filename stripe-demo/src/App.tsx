// src/App.tsx
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import StripeCheckout from "./checkout-form";
import OneTimeCheckout from "./one-time-checkout";
import SubscriptionCheckout from "./subscribtion-checkout";
import PaymentSuccess from "./success-cancel";

function App() {
  return (
    <Router>
      <div className='min-h-screen bg-gray-100 py-8'>
        <Routes>
          <Route path='/' element={<Navigate to='/checkout' replace />} />
          <Route path='/checkout' element={<StripeCheckout />} />
          <Route path='/one-time' element={<OneTimeCheckout />} />
          <Route path='/subscription' element={<SubscriptionCheckout />} />
          <Route path='/success' element={<PaymentSuccess />} />
          <Route
            path='/cancel'
            element={
              <div className='max-w-md mx-auto p-6 text-center'>
                <h1 className='text-2xl text-red-600 font-bold'>
                  Payment Cancelled
                </h1>
                <p>Your payment was cancelled. You can try again anytime.</p>
              </div>
            }
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
