/**
 * Validation Schemas using Zod
 */

const { z } = require('zod');

// ============= CART SCHEMAS =============

const addItemSchema = z.object({
  body: z.object({
    productId: z.string().min(1, 'Product ID is required'),
    quantity: z.number().int().min(1, 'Quantity must be at least 1').max(10, 'Quantity cannot exceed 10'),
    price: z.number().positive('Price must be a positive number'),
  }),
  params: z.object({
    sessionId: z.string().min(1, 'Session ID is required'),
  }),
});

const updateItemSchema = z.object({
  body: z.object({
    quantity: z.number().int().min(1, 'Quantity must be at least 1').max(10, 'Quantity cannot exceed 10'),
  }),
  params: z.object({
    sessionId: z.string().min(1, 'Session ID is required'),
    itemId: z.string().min(1, 'Item ID is required'),
  }),
});

const removeItemSchema = z.object({
  params: z.object({
    sessionId: z.string().min(1, 'Session ID is required'),
    itemId: z.string().min(1, 'Item ID is required'),
  }),
});

const getCartSchema = z.object({
  params: z.object({
    sessionId: z.string().min(1, 'Session ID is required'),
  }),
});

const applyCouponSchema = z.object({
  body: z.object({
    couponCode: z.string().min(1, 'Coupon code is required'),
  }),
  params: z.object({
    sessionId: z.string().min(1, 'Session ID is required'),
  }),
});

// ============= ORDER SCHEMAS =============

const createOrderSchema = z.object({
  body: z.object({
    sessionId: z.string().min(1, 'Session ID is required'),
  }),
});

const getOrderSchema = z.object({
  params: z.object({
    orderId: z.string().min(1, 'Order ID is required'),
  }),
});

module.exports = {
  // Cart schemas
  addItemSchema,
  updateItemSchema,
  removeItemSchema,
  getCartSchema,
  applyCouponSchema,
  // Order schemas
  createOrderSchema,
  getOrderSchema,
};
