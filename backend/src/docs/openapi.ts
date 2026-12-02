import { config } from '../config/env.js';

export function buildOpenApiSpec() {
  return {
    openapi: '3.0.3',
    info: {
      title: `RBG technologies REST API (${config.appEnv})`,
      version: '1.0.0',
      description:
        'E-commerce QA Automation Practice API supporting Playwright APIRequestContext, Postman, and multi-environment testing across DEV, QA, and UAT.',
    },
    servers: [
      {
        url: process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : `http://localhost:${config.port}`,
        description: `${config.appEnv} Environment`,
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    paths: {
      '/api/health': {
        get: {
          tags: ['System'],
          summary: 'Health check & environment metadata',
          responses: { '200': { description: 'Environment health status' } },
        },
      },
      '/api/auth/register': {
        post: {
          tags: ['Auth'],
          summary: 'Register a new customer account',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'password', 'fullName'],
                  properties: {
                    email: { type: 'string', example: 'newuser@testsphere.com' },
                    password: { type: 'string', example: 'Secure@123' },
                    fullName: { type: 'string', example: 'Alex Tester' },
                    phone: { type: 'string', example: '555-0199' },
                  },
                },
              },
            },
          },
          responses: {
            '201': { description: 'Customer registered and JWT issued' },
            '400': { description: 'Validation error' },
            '409': { description: 'Duplicate email' },
          },
        },
      },
      '/api/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'Authenticate and receive Bearer JWT',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'password'],
                  properties: {
                    email: { type: 'string', example: 'customer@testsphere.com' },
                    password: { type: 'string', example: 'Customer@123' },
                    rememberMe: { type: 'boolean', example: false },
                  },
                },
              },
            },
          },
          responses: {
            '200': { description: 'Login successful' },
            '401': { description: 'Invalid credentials' },
            '429': { description: 'Account locked after repeated failures' },
          },
        },
      },
      '/api/auth/logout': {
        post: {
          tags: ['Auth'],
          security: [{ bearerAuth: [] }],
          summary: 'Logout and revoke current session',
          responses: { '200': { description: 'Logged out' }, '401': { description: 'Unauthorized' } },
        },
      },
      '/api/auth/forgot-password': {
        post: {
          tags: ['Auth'],
          summary: 'Generate simulated password reset token',
          responses: { '200': { description: 'Reset token generated' } },
        },
      },
      '/api/auth/reset-password': {
        post: {
          tags: ['Auth'],
          summary: 'Reset password using token',
          responses: { '200': { description: 'Password reset' } },
        },
      },
      '/api/dashboard/summary': {
        get: {
          tags: ['Dashboard'],
          summary: 'Fetch KPI totals, recent orders, and sales breakdown',
          responses: { '200': { description: 'Dashboard metrics' } },
        },
      },
      '/api/categories': {
        get: {
          tags: ['Products'],
          summary: 'List all 5 product categories with product counts',
          responses: { '200': { description: 'Category list' } },
        },
      },
      '/api/products': {
        get: {
          tags: ['Products'],
          summary: 'List products with search, category, brand, price range, sorting, and pagination',
          parameters: [
            { name: 'search', in: 'query', schema: { type: 'string' } },
            { name: 'category', in: 'query', schema: { type: 'string' } },
            { name: 'brand', in: 'query', schema: { type: 'string' } },
            { name: 'minPrice', in: 'query', schema: { type: 'number' } },
            { name: 'maxPrice', in: 'query', schema: { type: 'number' } },
            { name: 'sort', in: 'query', schema: { type: 'string', enum: ['popularity', 'price_asc', 'price_desc', 'rating'] } },
            { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 12 } },
          ],
          responses: { '200': { description: 'Paginated products' } },
        },
      },
      '/api/products/{id}': {
        get: {
          tags: ['Products'],
          summary: 'Get single product details and customer reviews',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: { '200': { description: 'Product details' }, '404': { description: 'Not found' } },
        },
      },
      '/api/cart': {
        get: {
          tags: ['Cart'],
          security: [{ bearerAuth: [] }],
          summary: 'Get authenticated user shopping cart with subtotal, tax, shipping, and total',
          responses: { '200': { description: 'Cart summary' } },
        },
        post: {
          tags: ['Cart'],
          security: [{ bearerAuth: [] }],
          summary: 'Add product to cart',
          responses: { '200': { description: 'Updated cart' } },
        },
      },
      '/api/cart/{id}': {
        put: {
          tags: ['Cart'],
          security: [{ bearerAuth: [] }],
          summary: 'Update cart item quantity',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: { '200': { description: 'Updated cart' } },
        },
        delete: {
          tags: ['Cart'],
          security: [{ bearerAuth: [] }],
          summary: 'Remove item from cart',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: { '200': { description: 'Updated cart' } },
        },
      },
      '/api/coupons/validate': {
        post: {
          tags: ['Cart'],
          security: [{ bearerAuth: [] }],
          summary: 'Validate a discount coupon code',
          responses: { '200': { description: 'Coupon valid' }, '400': { description: 'Coupon invalid' } },
        },
      },
      '/api/orders': {
        get: {
          tags: ['Orders'],
          security: [{ bearerAuth: [] }],
          summary: 'List current user orders',
          responses: { '200': { description: 'Order list' } },
        },
        post: {
          tags: ['Orders'],
          security: [{ bearerAuth: [] }],
          summary: 'Place an order with shipping, billing, and simulated payment',
          responses: { '201': { description: 'Order created' }, '400': { description: 'Validation/Payment error' } },
        },
      },
      '/api/orders/{id}': {
        get: {
          tags: ['Orders'],
          security: [{ bearerAuth: [] }],
          summary: 'Get single order details and tracking history',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: { '200': { description: 'Order detail' } },
        },
      },
      '/api/orders/{id}/cancel': {
        post: {
          tags: ['Orders'],
          security: [{ bearerAuth: [] }],
          summary: 'Cancel an unshipped order',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: { '200': { description: 'Cancelled' } },
        },
      },
      '/api/orders/{id}/return': {
        post: {
          tags: ['Orders'],
          security: [{ bearerAuth: [] }],
          summary: 'Request return for a Delivered order',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: { '200': { description: 'Return initiated' } },
        },
      },
      '/api/profile': {
        get: {
          tags: ['Profile'],
          security: [{ bearerAuth: [] }],
          summary: 'Get user profile and saved addresses',
          responses: { '200': { description: 'Profile data' } },
        },
        put: {
          tags: ['Profile'],
          security: [{ bearerAuth: [] }],
          summary: 'Update personal info',
          responses: { '200': { description: 'Updated' } },
        },
      },
      '/api/defects': {
        get: {
          tags: ['Defect Lifecycle'],
          security: [{ bearerAuth: [] }],
          summary: 'List student/QA defect reports',
          responses: { '200': { description: 'Defect list' } },
        },
        post: {
          tags: ['Defect Lifecycle'],
          security: [{ bearerAuth: [] }],
          summary: 'Submit a new defect report',
          responses: { '201': { description: 'Defect created' } },
        },
      },
      '/api/admin/products': {
        post: {
          tags: ['Admin'],
          security: [{ bearerAuth: [] }],
          summary: 'Create a new product (Admin)',
          responses: { '201': { description: 'Created' }, '403': { description: 'Forbidden' } },
        },
      },
      '/api/admin/customers': {
        get: {
          tags: ['Admin'],
          security: [{ bearerAuth: [] }],
          summary: 'List all customer accounts (Admin)',
          responses: { '200': { description: 'Customers' }, '403': { description: 'Forbidden' } },
        },
      },
      '/api/admin/orders/{id}/status': {
        put: {
          tags: ['Admin'],
          security: [{ bearerAuth: [] }],
          summary: 'Update order status (Admin)',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: { '200': { description: 'Updated' } },
        },
      },
    },
  };
}
