const { v4: uuidv4 } = require('uuid');
const coupons = require("../data/coupons");

const carts = new Map();

class CartService {

  getCart(sessionId) {
    if (!carts.has(sessionId)) {
      carts.set(sessionId, {
        sessionId,
        items: [],
        coupon: null,
        subtotal: 0,
        discount: 0,
        total: 0,
      });
    }
    return carts.get(sessionId);
  }

  /**
   * Add a product to cart
   * @param {string} sessionId - Session ID
   * @param {string} productId - Product ID
   * @param {number} quantity - Quantity to add
   * @param {number} price - Product price
   * @returns {Object} Updated cart
   */
  addItem(sessionId, productId, quantity, price) {
    if (!productId || quantity <= 0 || !price) {
      throw new Error('Invalid product data: productId, quantity, and price are required');
    }

    if (quantity > 10) {
      throw new Error('Quantity per item must not exceed 10');
    }

    const cart = this.getCart(sessionId);
    const existingItem = cart.items.find(item => item.productId === productId);

    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;
      if (newQuantity > 10) {
        throw new Error('Quantity per item must not exceed 10');
      }
      existingItem.quantity = newQuantity;
      existingItem.lineTotal = existingItem.quantity * existingItem.price;
    } else {
      cart.items.push({
        itemId: this._generateItemId(),
        productId,
        quantity,
        price,
        lineTotal: quantity * price,
      });
    }

    this._updateTotals(cart);
    return cart;
  }

  /**
   * Update item quantity
   * @param {string} sessionId - Session ID
   * @param {string} itemId - Item ID
   * @param {number} quantity - New quantity
   * @returns {Object} Updated cart
   */
  updateItemQuantity(sessionId, itemId, quantity) {
    if (quantity <= 0) {
      throw new Error('Quantity must be greater than 0');
    }

    if (quantity > 10) {
      throw new Error('Quantity per item must not exceed 10');
    }

    const cart = this.getCart(sessionId);
    const item = cart.items.find(item => item.itemId === itemId);

    if (!item) {
      throw new Error('Item not found in cart');
    }

    item.quantity = quantity;
    item.lineTotal = item.quantity * item.price;

    this._updateTotals(cart);
    return cart;
  }

  removeItem(sessionId, itemId) {
    const cart = this.getCart(sessionId);
    const itemIndex = cart.items.findIndex(item => item.itemId === itemId);

    if (itemIndex === -1) {
      throw new Error('Item not found in cart');
    }

    cart.items.splice(itemIndex, 1);
    this._updateTotals(cart);
    return cart;
  }

  applyCoupon(sessionId, code) {
    const cart = this.getCart(sessionId);

    if (cart.coupon) {
      throw new Error("Coupon already applied");
    }

    const discount = coupons[code];
    if (!discount) {
      throw new Error("Invalid or unknown coupon");
    }

    cart.coupon = {
      code,
      discount,
    };

    this._updateTotals(cart);

    return cart;
  }

  /**
   * Clear entire cart
   * @param {string} sessionId - Session ID
   * @returns {Object} Cleared cart
   */
  clearCart(sessionId) {
    const cart = this.getCart(sessionId);
    cart.items = [];
    cart.coupon = null;
    this._updateTotals(cart);
    return cart;
  }

  /**
   * Private: Update cart totals
   */
  _updateTotals(cart) {
    cart.subtotal = cart.items.reduce((sum, item) => sum + item.lineTotal, 0);
    cart.discount = cart.coupon ? cart.coupon.discount : 0;
    cart.total = Math.max(0, cart.subtotal - cart.discount);
  }

  /**
   * Private: Generate unique item ID
   */
  _generateItemId() {
    return `item_${uuidv4()}`;
  }
}

module.exports = new CartService();
