import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import CartSidebar from '../CartSidebar';
import * as cartApi from '../../services/cartApi';

vi.mock('../../services/cartApi');

describe('CartSidebar Component', () => {
  const mockCart = {
    sessionId: 'session_123',
    items: [
      { itemId: 'item_1', productId: 'prod-1', quantity: 2, price: 50, lineTotal: 100 },
      { itemId: 'item_2', productId: 'prod-2', quantity: 1, price: 30, lineTotal: 30 },
    ],
    subtotal: 130,
    discount: 0,
    total: 130,
    coupon: null,
  };

  const mockSessionId = 'session_123';
  const mockOnOrderSuccess = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should display cart sidebar', async () => {
    cartApi.getCart.mockResolvedValue(mockCart);

    render(
      <CartSidebar sessionId={mockSessionId} onOrderSuccess={mockOnOrderSuccess} />
    );

    await waitFor(() => {
      expect(screen.getByTestId('cart-sidebar')).toBeInTheDocument();
      expect(screen.getByText('Shopping Cart')).toBeInTheDocument();
    });
  });

  it('should display all cart items', async () => {
    cartApi.getCart.mockResolvedValue(mockCart);

    render(
      <CartSidebar sessionId={mockSessionId} onOrderSuccess={mockOnOrderSuccess} />
    );

    await waitFor(() => {
      const items = screen.getAllByTestId('cart-item');
      expect(items).toHaveLength(2);
    });
  });

  it('should display subtotal and total', async () => {
    cartApi.getCart.mockResolvedValue(mockCart);

    render(
      <CartSidebar sessionId={mockSessionId} onOrderSuccess={mockOnOrderSuccess} />
    );

    await waitFor(() => {
      expect(screen.getByText('Subtotal:')).toBeInTheDocument();
      expect(screen.getAllByText('$130.00')).toHaveLength(2);
    });
  });

  it('should display discount when coupon applied', async () => {
    const cartWithDiscount = {
      ...mockCart,
      coupon: { code: 'SAVE20', discount: 20 },
      discount: 20,
      total: 110,
    };

    cartApi.getCart.mockResolvedValue(cartWithDiscount);

    render(
      <CartSidebar sessionId={mockSessionId} onOrderSuccess={mockOnOrderSuccess} />
    );

    await waitFor(() => {
      expect(screen.getByText('Discount:')).toBeInTheDocument();
      expect(screen.getByText('-$20.00')).toBeInTheDocument();
    });
  });

  it('should display empty cart message when no items', async () => {
    const emptyCart = { items: [], subtotal: 0, discount: 0, total: 0, coupon: null };
    cartApi.getCart.mockResolvedValue(emptyCart);

    render(
      <CartSidebar sessionId={mockSessionId} onOrderSuccess={mockOnOrderSuccess} />
    );

    await waitFor(() => {
      expect(screen.getByTestId('empty-cart')).toBeInTheDocument();
      expect(screen.getByText('Your cart is empty')).toBeInTheDocument();
    });
  });

  it('should display loading state initially', () => {
    cartApi.getCart.mockImplementation(
      () => new Promise(resolve => setTimeout(() => resolve(mockCart), 100))
    );

    render(
      <CartSidebar sessionId={mockSessionId} onOrderSuccess={mockOnOrderSuccess} />
    );

    expect(screen.getByText('Loading cart...')).toBeInTheDocument();
  });

  it('should display error message on fetch failure', async () => {
    cartApi.getCart.mockRejectedValue(new Error('Failed to fetch cart'));

    render(
      <CartSidebar sessionId={mockSessionId} onOrderSuccess={mockOnOrderSuccess} />
    );

    await waitFor(() => {
      expect(screen.getByTestId('sidebar-error')).toHaveTextContent(
        'Error loading cart: Failed to fetch cart'
      );
    });
  });

  it('should display checkout button when cart has items', async () => {
    cartApi.getCart.mockResolvedValue(mockCart);

    render(
      <CartSidebar sessionId={mockSessionId} onOrderSuccess={mockOnOrderSuccess} />
    );

    await waitFor(() => {
      expect(screen.getByTestId('checkout-button')).toBeInTheDocument();
    });
  });
});
