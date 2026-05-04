import { useEffect, useState } from 'react';
import { addItemToCart, getCart } from '../services/cartApi';
import CartItem from './CartItem';
import CouponInput from './CouponInput';
import CheckoutButton from './CheckoutButton';


export default function CartSidebar({ sessionId, onOrderSuccess }) {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);


  // On app load — seed cart with items if empty (for demo purposes)
  useEffect(() => {
    const fetchCart = async () => {
      setLoading(true);
      setError(null);
      try {
        const existingCart = await getCart(sessionId);
        if (existingCart && existingCart.items.length > 0) {
          setCart(existingCart);
          return;
        }

        await Promise.all([
          addItemToCart(sessionId, { productId: "p1", name: "Laptop", price: 10, quantity: 1 }),
          addItemToCart(sessionId, { productId: "p2", name: "Mouse", price: 5, quantity: 1 }),
        ]);

        const cart = await getCart(sessionId);

        setCart(cart);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    if (sessionId) {
      fetchCart();
    }
  }, [sessionId]);

  const handleCartUpdate = (updatedCart) => {
    setCart(updatedCart);
  };

  const handleCheckoutSuccess = (order) => {
    setCart(null);
    if (onOrderSuccess) {
      onOrderSuccess(order);
    }
  };

  if (loading) {
    return (
      <aside
        className="w-[350px] bg-gray-100 border-l border-gray-200 p-5 overflow-y-auto max-h-screen"
        data-testid="cart-sidebar"
      >
        <h2 className="m-0 mb-5 text-2xl font-semibold text-gray-800">Shopping Cart</h2>
        <p>Loading cart...</p>
      </aside>
    );
  }

  if (error && !cart) {
    return (
      <aside
        className="w-[350px] bg-gray-100 border-l border-gray-200 p-5 overflow-y-auto max-h-screen"
        data-testid="cart-sidebar"
      >
        <h2 className="m-0 mb-5 text-2xl font-semibold text-gray-800">Shopping Cart</h2>
        <div
          className="bg-red-100 border border-red-200 text-red-800 rounded px-3 py-2 mb-3 text-sm"
          data-testid="sidebar-error"
        >
          Error loading cart: {error}
        </div>
      </aside>
    );
  }

  return (
    <aside
      className="w-100 bg-gray-100 border-l border-gray-200 p-5 overflow-y-auto max-h-screen"
      data-testid="cart-sidebar"
    >
      <h2 className="m-0 mb-5 text-2xl font-semibold text-gray-800">Shopping Cart</h2>

      {cart && cart.items && cart.items.length > 0 ? (
        <>
          <div className="mb-5" data-testid="cart-items">
            {cart.items.map((item) => (
              <CartItem
                key={item.itemId}
                sessionId={sessionId}
                item={item}
                onUpdate={handleCartUpdate}
                onRemove={handleCartUpdate}
              />
            ))}
          </div>

          <div className="bg-white border border-gray-200 rounded p-4 mb-5" data-testid="cart-totals">
            <div className="flex justify-between mb-2 text-sm">
              <span>Subtotal:</span>
              <span className="font-semibold text-gray-800">{`$${cart.subtotal.toFixed(2)}`}</span>
            </div>

            {cart.discount > 0 && (
              <div className="flex justify-between mb-2 text-sm">
                <span>Discount:</span>
                <span className="font-semibold text-green-600">{`-$${cart.discount.toFixed(2)}`}</span>
              </div>
            )}

            <div className="flex justify-between border-t border-gray-200 pt-2 text-base font-bold mb-0">
              <strong>Total:</strong>
              <strong className="font-semibold text-gray-800">{`$${cart.total?.toFixed(2)}`}</strong>
            </div>
          </div>

          <CouponInput sessionId={sessionId} cart={cart} onApply={handleCartUpdate} />

          <CheckoutButton
            sessionId={sessionId}
            cart={cart}
            onSuccess={handleCheckoutSuccess}
          />
        </>
      ) : (
        <div className="text-center py-10 px-5 text-gray-500" data-testid="empty-cart">
          <p>Your cart is empty</p>
        </div>
      )}
    </aside>
  );
}
