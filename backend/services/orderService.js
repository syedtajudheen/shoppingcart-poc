const { v4: uuidv4 } = require('uuid');
const cartService = require('./cartService');

const orders = [];

class OrderService {
  createOrder(sessionId) {
    if (!sessionId) {
      throw new Error('Session ID is required');
    }

    const cart = cartService.getCart(sessionId);

    if (!cart.items || cart.items.length === 0) {
      throw new Error('Cannot create order: cart is empty');
    }

    const orderItems = cart.items.map(item => ({
      itemId: item.itemId,
      productId: item.productId,
      quantity: item.quantity,
      price: item.price, // Price snapshot at order time
      lineTotal: item.lineTotal,
    }));

    const id = this._generateOrderId();
    const order = {
      id,
      sessionId,
      items: orderItems,
      coupon: cart.coupon ? { ...cart.coupon } : null,
      subtotal: cart.subtotal,
      discount: cart.discount,
      total: cart.total,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    orders.push(order);

    cartService.clearCart(sessionId);

    return order;
  }

  getOrder(orderId) {
    if (!orderId) {
      throw new Error('Order ID is required');
    }

    const order = orders.find((order) => order.id === orderId);

    if (!order) {
      throw new Error(`Order not found: ${orderId}`);
    }

    return order;
  }

  updateOrderStatus(orderId, status) {
    const order = this.getOrder(orderId);
    order.status = status;
    return order;
  }

  /**
   * Private: Generate unique order ID
   */
  _generateOrderId() {
    return `order_${uuidv4()}`;
  }
}

module.exports = new OrderService();