import { useState } from 'react';
import { applyCoupon } from '../services/cartApi';


export default function CouponInput({ sessionId, onApply }) {
  const [code, setCode] = useState("");
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleApply = async () => {
    if (!code.trim()) return;
    setLoading(true);
    setMessage(null);
    setError(null);
    try {
      const updatedCart = await applyCoupon(sessionId, code);
      setMessage(`✅ Coupon applied! ₹${updatedCart.discount} off`);
      onApply(updatedCart);
    } catch (err) {
      setError(err.message || "Failed to apply coupon");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 border rounded-lg mb-4">
      <div className="flex gap-2">
        <input
          type="text"
          value={code}
          onChange={e => setCode(e.target.value.toUpperCase())}
          placeholder="Enter coupon code"
          className="border rounded px-3 py-2 flex-1 text-sm"
        />
        <button
          onClick={handleApply}
          disabled={loading || !code.trim()}
          className="bg-green-500 text-white px-4 py-2 rounded disabled:opacity-50"
        >
          {loading ? "Applying..." : "Apply"}
        </button>
      </div>

      {message && <p className="text-green-600 text-sm mt-2">{message}</p>}

      {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
    </div>
  );
}

