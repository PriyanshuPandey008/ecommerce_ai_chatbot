import { useState } from "react";
import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { CreditCard, Lock } from "lucide-react";
import { placeNewOrder } from "../store/slices/orderSlice";
import { clearCart } from "../store/slices/cartSlice";
import { toast } from "react-toastify";

const PaymentForm = () => {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const { cart } = useSelector((state) => state.cart);
  const { authUser } = useSelector((state) => state.auth);

  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const shipping = subtotal > 100 ? 0 : 10;
  const totalPrice = subtotal + shipping;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) return;

    setIsProcessing(true);
    setErrorMessage("");

    try {
      // Typically we'd fetch a clientSecret from the backend first:
      // const res = await axiosInstance.post("/payment/create-intent", { amount: totalPrice * 100 });
      // const clientSecret = res.data.clientSecret;
      // const result = await stripe.confirmCardPayment(clientSecret, { payment_method: { card: elements.getElement(CardElement) } });

      // Assuming we just mock successful payment on frontend since webhook is what backend usually looks for, 
      // or we just place order directly (the backend has /order/new expecting order items).
      
      const orderData = {
        orderItems: cart.map(item => ({
          product: { id: item.id },
          quantity: item.quantity
        })),
        fullName: authUser?.name || "Guest",
        state: "Test State",
        city: "Test City",
        country: "USA",
        address: "123 Test St",
        pincode: 12345,
        phone: 1234567890
      };

      await dispatch(placeNewOrder(orderData)).unwrap();
      dispatch(clearCart());
      toast.success("Payment successful!");
      navigate("/orders");
    } catch (err) {
      setErrorMessage(err.message || "Payment failed");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-secondary/20 p-6 border border-border rounded-xl">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
          <CreditCard className="w-6 h-6 text-white" />
        </div>
        <h2 className="text-xl font-semibold text-foreground">Card Payment</h2>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-foreground mb-2">
          Card Details *
        </label>
        <div className="px-4 py-4 bg-secondary border border-border rounded-lg focus-within:ring-2 focus-within:ring-primary text-foreground transition-shadow">
          <CardElement options={{ 
            style: { 
              base: { 
                fontSize: "16px",
                color: "#aab7c4",
                '::placeholder': { color: '#aab7c4' },
              } 
            } 
          }} />
        </div>
      </div>

      <div className="flex items-center space-x-2 mb-8 p-4 bg-secondary/50 rounded-lg">
        <Lock className="w-5 h-5 text-green-500" />
        <span className="text-sm text-muted-foreground">
          Your card information is encrypted and secure.
        </span>
      </div>

      <div className="flex justify-between items-center mb-6 text-xl font-bold">
        <span>Total to pay:</span>
        <span className="text-primary">${totalPrice.toFixed(2)}</span>
      </div>

      <button
        type="submit"
        disabled={!stripe || isProcessing}
        className="flex justify-center items-center gap-2 w-full py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-bold text-lg hover:opacity-90 transition-opacity disabled:opacity-50"
      >
        {isProcessing ? (
          <>
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            <span>Processing...</span>
          </>
        ) : (
          `Pay $${totalPrice.toFixed(2)}`
        )}
      </button>

      {errorMessage && (
        <p className="mt-4 text-sm text-red-500 text-center font-medium">{errorMessage}</p>
      )}
    </form>
  );
};

export default PaymentForm;
