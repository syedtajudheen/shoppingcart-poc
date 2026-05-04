import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Common error handler
const handleError = (err, defaultMessage) => {
  console.error(defaultMessage, err);
  const message =
    err.response?.data?.error ||
    err.response?.data?.message ||
    err.message ||
    defaultMessage;

  throw new Error(message, { cause: err });
};

/**
 * Get cart for a session
 */
export const getCart = async (sessionId) => {
  try {
    const { data } = await api.get(`/cart/${sessionId}`);
    return data;
  } catch (err) {
    handleError(err, 'Failed to fetch cart');
  }
};

/**
 * Add item to cart
 */
export const addItemToCart = async (sessionId, { productId, quantity, price }) => {
  try {
    const { data } = await api.post(`/cart/${sessionId}/items`, {
      productId,
      quantity,
      price,
    });
    return data;
  } catch (err) {
    handleError(err, 'Failed to add item');
  }
};

/**
 * Update item quantity
 */
export const updateItemQuantity = async (sessionId, itemId, quantity) => {
  try {
    const { data } = await api.put(`/cart/${sessionId}/items/${itemId}`, {
      quantity,
    });
    return data;
  } catch (err) {
    handleError(err, 'Failed to update item quantity');
  }
};

/**
 * Remove item from cart
 */
export const removeItemFromCart = async (sessionId, itemId) => {
  try {
    const { data } = await api.delete(`/cart/${sessionId}/items/${itemId}`);
    return data;
  } catch (err) {
    handleError(err, 'Failed to remove item');
  }
};

/**
 * Apply coupon to cart
 */
export const applyCoupon = async (sessionId, couponCode, discountAmount) => {
  try {
    const { data } = await api.post(`/cart/${sessionId}/coupon`, {
      couponCode,
      discountAmount,
    });
    return data;
  } catch (err) {
    handleError(err, 'Failed to apply coupon');
  }
};

/**
 * Remove coupon from cart
 */
// export const removeCoupon = async (sessionId) => {
//   try {
//     const { data } = await api.delete(`/cart/${sessionId}/coupon`);
//     return data;
//   } catch (err) {
//     handleError(err, 'Failed to remove coupon');
//   }
// };

/**
 * Create order from cart
 */
export const createOrder = async (sessionId) => {
  try {
    const { data } = await api.post(`/orders`, { sessionId });
    return data;
  } catch (err) {
    handleError(err, 'Failed to create order');
  }
};

/**
 * Get order details
 */
export const getOrder = async (orderId) => {
  try {
    const { data } = await api.get(`/orders/${orderId}`);
    return data;
  } catch (err) {
    handleError(err, 'Failed to fetch order');
  }
};
