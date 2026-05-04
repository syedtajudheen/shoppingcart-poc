var express = require('express');
var router = express.Router();
var cartService = require('../services/cartService');
var { validateRequest } = require('../middleware/validateRequest');
var {
  addItemSchema,
  updateItemSchema,
  removeItemSchema,
  getCartSchema,
  applyCouponSchema,
} = require('../middleware/validation');

/**
 * GET /api/v1/cart/:sessionId
 * Return cart with line items and subtotal
 */
router.get('/cart/:sessionId', validateRequest(getCartSchema), function(req, res, next) {
  try {
    const { sessionId } = req.validated.params;
    const cart = cartService.getCart(sessionId);
    res.json(cart);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * POST /api/v1/cart/:sessionId/items
 * Add a product to cart (productId, quantity, price)
 */
router.post('/cart/:sessionId/items', validateRequest(addItemSchema), function(req, res, next) {
  try {
    const { sessionId } = req.validated.params;
    const { productId, quantity, price } = req.validated.body;

    const cart = cartService.addItem(sessionId, productId, quantity, price);
    res.status(201).json(cart);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * PUT /api/v1/cart/:sessionId/items/:itemId
 * Update item quantity
 */
router.put('/cart/:sessionId/items/:itemId', validateRequest(updateItemSchema), function(req, res, next) {
  try {
    const { sessionId, itemId } = req.validated.params;
    const { quantity } = req.validated.body;

    const cart = cartService.updateItemQuantity(sessionId, itemId, quantity);
    res.json(cart);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * DELETE /api/v1/cart/:sessionId/items/:itemId
 * Remove item from cart
 */
router.delete('/cart/:sessionId/items/:itemId', validateRequest(removeItemSchema), function(req, res, next) {
  try {
    const { sessionId, itemId } = req.validated.params;
    const cart = cartService.removeItem(sessionId, itemId);
    res.json(cart);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * POST /api/v1/cart/:sessionId/coupon
 * Apply a fixed-discount coupon code
 */
router.post('/cart/:sessionId/coupon', validateRequest(applyCouponSchema), function(req, res, next) {
  try {
    const { sessionId } = req.validated.params;
    const { couponCode } = req.validated.body;

    const cart = cartService.applyCoupon(sessionId, couponCode);
    res.status(201).json(cart);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
