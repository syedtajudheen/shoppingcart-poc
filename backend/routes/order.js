var express = require('express');
var router = express.Router();
var orderService = require('../services/orderService');
var { validateRequest } = require('../middleware/validateRequest');
var { createOrderSchema, getOrderSchema } = require('../middleware/validation');

/**
 * POST /api/v1/orders
 * Create order from cart (validates cart is non-empty)
 */
router.post('/orders', validateRequest(createOrderSchema), function(req, res, next) {
  try {
    const { sessionId } = req.validated.body;
    const order = orderService.createOrder(sessionId);
    res.status(201).json(order);
  } catch (error) {
    // FR-09: Reject order if cart is empty with 422 status
    const statusCode = error.message.includes('empty') ? 422 : 400;
    res.status(statusCode).json({ error: error.message });
  }
});

/**
 * GET /api/v1/orders/:orderId
 */
router.get('/orders/:orderId', validateRequest(getOrderSchema), function(req, res, next) {
  try {
    const { orderId } = req.validated.params;
    const order = orderService.getOrder(orderId);
    res.json(order);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
