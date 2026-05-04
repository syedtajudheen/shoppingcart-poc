import { useState } from 'react';
import { updateItemQuantity, removeItemFromCart } from '../services/cartApi';


export default function CartItem({ sessionId, item, onUpdate, onRemove }) {
  const [quantity, setQuantity] = useState(item.quantity);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleQuantityChange = async (newQuantity) => {
    if (newQuantity < 1 || newQuantity > 10) return;

    setLoading(true);
    setError(null);

    try {
      const updatedCart = await updateItemQuantity(sessionId, item.itemId, newQuantity);
      setQuantity(newQuantity);
      onUpdate(updatedCart);
    } catch (err) {
      setError(err.message);
      setQuantity(item.quantity); // Revert on error
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async () => {
    setLoading(true);
    setError(null);

    try {
      const updatedCart = await removeItemFromCart(sessionId, item.itemId);
      onRemove(updatedCart);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="bg-white border border-gray-200 rounded p-4 mb-3"
      data-testid="cart-item"
    >
      <div className="mb-3">
        <h3 className="m-0 mb-1 text-base font-semibold text-gray-800">{item.productId}</h3>
        <p className="m-0 text-sm text-gray-600">${item.price.toFixed(2)} each</p>
        <p className="m-0 text-sm text-gray-600">Line Total: ${item.lineTotal.toFixed(2)}</p>
      </div>

      <div className="flex items-center gap-2 mb-3">
        <button
          onClick={() => handleQuantityChange(quantity - 1)}
          disabled={quantity <= 1 || loading}
          aria-label="Decrease quantity"
          data-testid="decrease-qty"
          className="w-8 h-8 p-0 border border-gray-200 bg-gray-100 rounded font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-200"
        >
          −
        </button>
        <input
          type="number"
          value={quantity}
          onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
          onBlur={(e) => handleQuantityChange(parseInt(e.target.value) || item.quantity)}
          disabled={loading}
          min="1"
          max="10"
          data-testid="quantity-input"
          className="w-14 px-2 py-1 border border-gray-200 rounded text-center text-base"
        />
        <button
          onClick={() => handleQuantityChange(quantity + 1)}
          disabled={quantity >= 10 || loading}
          aria-label="Increase quantity"
          data-testid="increase-qty"
          className="w-8 h-8 p-0 border border-gray-200 bg-gray-100 rounded font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-200"
        >
          +
        </button>
      </div>

      <button
        onClick={handleRemove}
        disabled={loading}
        className="w-full py-2 bg-red-600 text-white rounded font-semibold transition-colors hover:bg-red-700 disabled:opacity-60 disabled:cursor-not-allowed"
        data-testid="remove-item"
      >
        Remove
      </button>

      {error && (
        <div
          className="bg-red-100 border border-red-200 text-red-800 rounded px-3 py-2 mt-3 text-xs"
          data-testid="item-error"
        >
          {error}
        </div>
      )}
    </div>
  );
}
