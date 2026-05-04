/**
 * Unit Tests for CartService
 */

const cartService = require('../cartService');

// Helper to reset cart state between tests
function resetCarts() {
  // Clear all carts by creating a fresh service instance
  Object.keys(cartService).forEach(key => {
    if (key !== 'getCart' && key !== 'addItem' && key !== 'updateItemQuantity' && 
        key !== 'removeItem' && key !== 'applyCoupon' && key !== 'removeCoupon' && 
        key !== 'clearCart' && key !== '_updateTotals' && key !== '_generateItemId') {
      delete cartService[key];
    }
  });
}

describe('CartService', () => {
  const sessionId = 'test-session-123';

  beforeEach(() => {
    // Clear cart for each test
    const cart = cartService.getCart(sessionId);
    if (cart) {
      cartService.clearCart(sessionId);
    }
  });

  describe('getCart', () => {
    test('should create a new cart if it does not exist', () => {
      const newSessionId = 'new-session-456';
      const cart = cartService.getCart(newSessionId);

      expect(cart).toBeDefined();
      expect(cart.sessionId).toBe(newSessionId);
      expect(cart.items).toEqual([]);
      expect(cart.coupon).toBeNull();
      expect(cart.subtotal).toBe(0);
      expect(cart.total).toBe(0);
    });

    test('should return existing cart', () => {
      cartService.addItem(sessionId, 'prod-1', 2, 50);
      const cart1 = cartService.getCart(sessionId);
      const cart2 = cartService.getCart(sessionId);

      expect(cart1).toBe(cart2);
      expect(cart1.items.length).toBe(1);
    });
  });

  describe('FR-01: addItem', () => {
    test('should add a new item to cart', () => {
      const cart = cartService.addItem(sessionId, 'prod-1', 2, 50);

      expect(cart.items.length).toBe(1);
      expect(cart.items[0].productId).toBe('prod-1');
      expect(cart.items[0].quantity).toBe(2);
      expect(cart.items[0].price).toBe(50);
      expect(cart.items[0].lineTotal).toBe(100);
      expect(cart.subtotal).toBe(100);
    });

    test('should increase quantity if item already exists', () => {
      cartService.addItem(sessionId, 'prod-1', 2, 50);
      const cart = cartService.addItem(sessionId, 'prod-1', 3, 50);

      expect(cart.items.length).toBe(1);
      expect(cart.items[0].quantity).toBe(5);
      expect(cart.items[0].lineTotal).toBe(250);
      expect(cart.subtotal).toBe(250);
    });

    test('should add multiple different items', () => {
      cartService.addItem(sessionId, 'prod-1', 1, 50);
      const cart = cartService.addItem(sessionId, 'prod-2', 2, 30);

      expect(cart.items.length).toBe(2);
      expect(cart.subtotal).toBe(110);
    });

    test('should throw error if productId is missing', () => {
      expect(() => {
        cartService.addItem(sessionId, null, 2, 50);
      }).toThrow('Invalid product data');
    });

    test('should throw error if quantity is invalid', () => {
      expect(() => {
        cartService.addItem(sessionId, 'prod-1', 0, 50);
      }).toThrow('Invalid product data');
    });

    test('should throw error if price is missing', () => {
      expect(() => {
        cartService.addItem(sessionId, 'prod-1', 2, null);
      }).toThrow('Invalid product data');
    });

    test('FR-06: should throw error if quantity exceeds 10', () => {
      expect(() => {
        cartService.addItem(sessionId, 'prod-1', 11, 50);
      }).toThrow('Quantity per item must not exceed 10');
    });

    test('FR-06: should throw error if adding quantity would exceed 10', () => {
      cartService.addItem(sessionId, 'prod-1', 7, 50);
      expect(() => {
        cartService.addItem(sessionId, 'prod-1', 5, 50);
      }).toThrow('Quantity per item must not exceed 10');
    });
  });

  describe('updateItemQuantity', () => {
    test('should update item quantity', () => {
      const addedCart = cartService.addItem(sessionId, 'prod-1', 2, 50);
      const itemId = addedCart.items[0].itemId;

      const updatedCart = cartService.updateItemQuantity(sessionId, itemId, 5);

      expect(updatedCart.items[0].quantity).toBe(5);
      expect(updatedCart.items[0].lineTotal).toBe(250);
      expect(updatedCart.subtotal).toBe(250);
    });

    test('should throw error if quantity is zero', () => {
      const addedCart = cartService.addItem(sessionId, 'prod-1', 2, 50);
      const itemId = addedCart.items[0].itemId;

      expect(() => {
        cartService.updateItemQuantity(sessionId, itemId, 0);
      }).toThrow('Quantity must be greater than 0');
    });

    test('should throw error if quantity is negative', () => {
      const addedCart = cartService.addItem(sessionId, 'prod-1', 2, 50);
      const itemId = addedCart.items[0].itemId;

      expect(() => {
        cartService.updateItemQuantity(sessionId, itemId, -5);
      }).toThrow('Quantity must be greater than 0');
    });

    test('should throw error if quantity exceeds 10', () => {
      const addedCart = cartService.addItem(sessionId, 'prod-1', 2, 50);
      const itemId = addedCart.items[0].itemId;

      expect(() => {
        cartService.updateItemQuantity(sessionId, itemId, 11);
      }).toThrow('Quantity per item must not exceed 10');
    });

    test('should throw error if item not found', () => {
      expect(() => {
        cartService.updateItemQuantity(sessionId, 'nonexistent-id', 5);
      }).toThrow('Item not found in cart');
    });
  });

  describe('removeItem', () => {
    test('should remove item from cart', () => {
      const addedCart = cartService.addItem(sessionId, 'prod-1', 2, 50);
      const itemId = addedCart.items[0].itemId;

      const updatedCart = cartService.removeItem(sessionId, itemId);

      expect(updatedCart.items.length).toBe(0);
      expect(updatedCart.subtotal).toBe(0);
    });

    test('should remove only specified item', () => {
      cartService.addItem(sessionId, 'prod-1', 2, 50);
      cartService.addItem(sessionId, 'prod-2', 1, 30);
      const cart = cartService.getCart(sessionId);
      const itemIdToRemove = cart.items[0].itemId;

      const updatedCart = cartService.removeItem(sessionId, itemIdToRemove);

      expect(updatedCart.items.length).toBe(1);
      expect(updatedCart.items[0].productId).toBe('prod-2');
      expect(updatedCart.subtotal).toBe(30);
    });

    test('should throw error if item not found', () => {
      expect(() => {
        cartService.removeItem(sessionId, 'nonexistent-id');
      }).toThrow('Item not found in cart');
    });
  });

  describe('FR-05: applyCoupon', () => {
    test('should apply a coupon code with fixed discount', () => {
      cartService.addItem(sessionId, 'prod-1', 2, 50);
      const cart = cartService.applyCoupon(sessionId, 'SAVE10', 10);

      expect(cart.coupon).toBeDefined();
      expect(cart.coupon.code).toBe('SAVE10');
      expect(cart.coupon.discount).toBe(10);
      expect(cart.discount).toBe(10);
      expect(cart.total).toBe(90);
    });

    test('should throw error if coupon code is missing', () => {
      cartService.addItem(sessionId, 'prod-1', 2, 50);
      expect(() => {
        cartService.applyCoupon(sessionId, null, 10);
      }).toThrow('Invalid or unknown coupon');
    });
  });

  describe('cart calculations', () => {
    test('should calculate correct subtotal', () => {
      cartService.addItem(sessionId, 'prod-1', 2, 50);
      cartService.addItem(sessionId, 'prod-2', 3, 30);
      const cart = cartService.getCart(sessionId);

      expect(cart.subtotal).toBe(190);
      expect(cart.total).toBe(190);
    });

    test('should calculate correct total with coupon', () => {
      cartService.addItem(sessionId, 'prod-1', 2, 50);
      cartService.addItem(sessionId, 'prod-2', 3, 30);
      const cart = cartService.applyCoupon(sessionId, 'SAVE50', 50);

      expect(cart.subtotal).toBe(190);
      expect(cart.discount).toBe(50);
      expect(cart.total).toBe(140);
    });
  });

  describe('clearCart', () => {
    test('should clear all items and coupon', () => {
      cartService.addItem(sessionId, 'prod-1', 2, 50);
      cartService.applyCoupon(sessionId, 'SAVE10', 10);

      const cart = cartService.clearCart(sessionId);

      expect(cart.items.length).toBe(0);
      expect(cart.coupon).toBeNull();
      expect(cart.subtotal).toBe(0);
      expect(cart.total).toBe(0);
    });
  });
});
