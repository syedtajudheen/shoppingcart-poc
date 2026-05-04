import { useState } from 'react';
import { createOrder } from '../services/cartApi';


export default function CheckoutButton({ sessionId, cart, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [orderId, setOrderId] = useState(null);

  const handleCheckout = async () => {
    setError(null);
    setOrderId(null);
    setLoading(true);

    try {
      const order = await createOrder(sessionId);
      setOrderId(order.orderId);
      onSuccess(order);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (orderId) {
    return (
      <div
        className="bg-green-100 border border-green-200 rounded p-5"
        data-testid="checkout-success"
      >
        <div className="text-green-800 text-center">
          <h3 className="m-0 mb-2 text-lg font-semibold">✓ Order Created Successfully!</h3>
          <p className="my-2 text-base">
            Order ID: <strong data-testid="order-id">{orderId}</strong>
          </p>
          <p className="my-2 text-base">
            Total: <strong>${cart.total.toFixed(2)}</strong>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="bg-white border border-gray-200 rounded p-4"
      data-testid="checkout-button"
    >
      <button
        onClick={handleCheckout}
        disabled={loading || !cart || cart.items.length === 0}
        className="w-full py-3 bg-green-600 text-white rounded font-semibold text-base transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed disabled:opacity-60 hover:bg-green-700"
        data-testid="checkout-btn"
      >
        {loading ? 'Processing...' : `Checkout - $${(cart?.total || 0).toFixed(2)}`}
      </button>

      {error && (
        <div
          className="bg-red-100 border border-red-200 text-red-800 rounded px-3 py-2 mt-3 text-sm"
          data-testid="checkout-error"
        >
          <strong>Error:</strong> {error}
        </div>
      )}

      {(!cart || cart.items.length === 0) && !error && (
        <p className="text-gray-500 text-center mt-2 text-sm">Cart is empty</p>
      )}
    </div>
  );
}
