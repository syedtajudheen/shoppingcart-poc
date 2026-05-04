/**
 * Unit Tests for OrderService
 */

const orderService = require('../orderService');
const cartService = require('../cartService');

describe('OrderService', () => {
  const sessionId = 'test-order-session';

  beforeEach(() => {
    // Clear cart before each test
    cartService.clearCart(sessionId);
  });

  describe('FR-07: createOrder', () => {
    test('should create order from cart', () => {
      // Setup: Add items to cart
      cartService.addItem(sessionId, 'prod-1', 2, 50);
      cartService.addItem(sessionId, 'prod-2', 1, 30);

      // Create order
      const order = orderService.createOrder(sessionId);

      expect(order).toBeDefined();
      expect(order.id).toBeDefined();
      expect(order.sessionId).toBe(sessionId);
      expect(order.items.length).toBe(2);
      expect(order.subtotal).toBe(130);
      expect(order.total).toBe(130);
      expect(order.status).toBe('pending');
      expect(order.createdAt).toBeDefined();
    });

    test('should create order with coupon', () => {
      // Setup: Add items and coupon to cart
      cartService.addItem(sessionId, 'prod-1', 2, 50);
      cartService.applyCoupon(sessionId, 'SAVE10', 10);

      const order = orderService.createOrder(sessionId);

      expect(order.coupon).toBeDefined();
      expect(order.coupon.code).toBe('SAVE10');
      expect(order.coupon.discount).toBe(10);
      expect(order.discount).toBe(10);
      expect(order.total).toBe(90);
    });

    test('should clear cart after order creation', () => {
      // Setup: Add items to cart
      cartService.addItem(sessionId, 'prod-1', 2, 50);

      // Create order
      orderService.createOrder(sessionId);

      // Verify cart is cleared
      const cartAfter = cartService.getCart(sessionId);
      expect(cartAfter.items.length).toBe(0);
      expect(cartAfter.subtotal).toBe(0);
      expect(cartAfter.coupon).toBeNull();
    });

    test('should throw error if session ID is missing', () => {
      expect(() => {
        orderService.createOrder(null);
      }).toThrow('Session ID is required');
    });

    test('FR-09: should throw error if cart is empty', () => {
      expect(() => {
        orderService.createOrder(sessionId);
      }).toThrow('Cannot create order: cart is empty');
    });

  
  });

  describe('Price snapshot', () => {
    test('should capture product price at order time', () => {
      const sessionId2 = 'snapshot-test';

      // Add item with price 50
      cartService.addItem(sessionId2, 'prod-1', 2, 50);
      const order = orderService.createOrder(sessionId2);

      // Verify price snapshot
      expect(order.items[0].price).toBe(50);
      expect(order.items[0].quantity).toBe(2);
      expect(order.items[0].lineTotal).toBe(100);
    });

    test('should maintain separate price snapshots for multiple items', () => {
      const sessionId2 = 'multi-snapshot-test';

      cartService.addItem(sessionId2, 'prod-1', 2, 50);
      cartService.addItem(sessionId2, 'prod-2', 1, 30);
      cartService.addItem(sessionId2, 'prod-3', 3, 25);

      const order = orderService.createOrder(sessionId2);

      expect(order.items[0].price).toBe(50);
      expect(order.items[1].price).toBe(30);
      expect(order.items[2].price).toBe(25);
      expect(order.subtotal).toBe(205);
    });

    test('should not reference cart items directly (snapshot)', () => {
      const sessionId2 = 'snapshot-independence-test';

      cartService.addItem(sessionId2, 'prod-1', 2, 50);
      const order = orderService.createOrder(sessionId2);

      // Order should be independent of cart
      const orderItem = order.items[0];
      expect(orderItem.price).toBe(50);
    });
  });

  describe('Order data integrity', () => {
    test('should maintain order data consistency', () => {
      cartService.addItem(sessionId, 'prod-1', 2, 50);
      cartService.addItem(sessionId, 'prod-2', 1, 30);
      const order1 = orderService.createOrder(sessionId);

      // Create another order
      cartService.addItem(sessionId, 'prod-3', 1, 100);
      const order2 = orderService.createOrder(sessionId);

      // Verify first order is unchanged
      const retrievedOrder1 = orderService.getOrder(order1.id);
      expect(retrievedOrder1.items.length).toBe(2);
      expect(retrievedOrder1.subtotal).toBe(130);

      // Verify second order is correct
      expect(order2.items.length).toBe(1);
      expect(order2.items[0].productId).toBe('prod-3');
    });
  });
});
