/**
 * Zod Validation Middleware
 */

/**
 * Create a validation middleware for a given schema
 * @param {Object} schema - Zod schema to validate against
 * @returns {Function} Express middleware function
 */
const validateRequest = (schema) => {
  return (req, res, next) => {
    try {
      // Validate request structure (body, params, query)
      const validated = schema.parse({
        body: req.body,
        params: req.params,
        query: req.query,
      });

      // Attach validated data to request for use in route handler
      req.validated = validated;
      next();
    } catch (error) {
      if (error.name === 'ZodError') {
        const issues = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
        }));
        return res.status(400).json({
          error: 'Validation failed',
          issues,
        });
      }
      next(error);
    }
  };
};

module.exports = { validateRequest };
