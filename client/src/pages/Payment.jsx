import { useState, useEffect } from "react";
import { ArrowLeft, Check } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Elements } from "@stripe/react-stripe-js";
import PaymentForm from "../components/PaymentForm";
import { loadStripe } from "@stripe/stripe-js";

// Make sure to call `loadStripe` outside of a component’s render to avoid recreating the `Stripe` object on every render.
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || "pk_test_51TSzAlPvsquyZUbREH57Bd9XKkASO2YBi0VFIbLPEV7Cw1hYZ4gM8E69B2bh5umEVCZWgm60qXHY8dVjhpbBdb7M00qg2upbTe");

const Payment = () => {
  const { cart } = useSelector((state) => state.cart);
  const { authUser } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  useEffect(() => {
    if (!authUser) navigate("/");
    if (cart.length === 0) navigate("/cart");
  }, [authUser, cart, navigate]);

  return (
    <div className="min-h-screen pt-24 pb-12 bg-slate-50 dark:bg-slate-900">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="mb-8">
          <Link to="/cart" className="flex items-center text-slate-500 hover:text-blue-600 transition-colors mb-4 w-fit">
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Cart
          </Link>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            Checkout Process
          </h1>
        </div>

        <div className="glass-card p-6 md:p-8 rounded-2xl">
          <div className="mb-8">
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white">
                <Check className="w-5 h-5" />
              </div>
              <span className="text-lg font-medium">Authentication</span>
            </div>
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white">
                <Check className="w-5 h-5" />
              </div>
              <span className="text-lg font-medium">Cart Validated</span>
            </div>
            <div className="flex items-center space-x-4 opacity-50">
              <div className="w-8 h-8 rounded-full border-2 border-primary flex items-center justify-center text-primary font-bold">
                3
              </div>
              <span className="text-lg font-medium">Payment</span>
            </div>
          </div>

          <Elements stripe={stripePromise}>
            <PaymentForm />
          </Elements>
        </div>
      </div>
    </div>
  );
};

export default Payment;
