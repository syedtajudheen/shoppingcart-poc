import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import CheckoutButton from '../CheckoutButton';
import * as cartApi from '../../services/cartApi';

vi.mock('../../services/cartApi');

describe('CheckoutButton Component', () => {
  const mockCart = {
    items: [{ itemId: 'item_1', productId: 'prod-1', quantity: 2, price: 50, lineTotal: 100 }],
    subtotal: 100,
    discount: 0,
    total: 100,
    coupon: null,
  };

  const mockSessionId = 'session_123';
  const mockOnSuccess = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render checkout button with total', () => {
    render(
      <CheckoutButton
        sessionId={mockSessionId}
        cart={mockCart}
        onSuccess={mockOnSuccess}
      />
    );

    expect(screen.getByTestId('checkout-btn')).toBeInTheDocument();
    expect(screen.getByTestId('checkout-btn')).toHaveTextContent('Checkout - $100.00');
  });

  it('should disable checkout when cart is empty', () => {
    const emptyCart = { items: [], subtotal: 0, total: 0, discount: 0 };

    render(
      <CheckoutButton
        sessionId={mockSessionId}
        cart={emptyCart}
        onSuccess={mockOnSuccess}
      />
    );

    expect(screen.getByTestId('checkout-btn')).toBeDisabled();
  });

  it('should create order successfully and show order ID', async () => {
    const order = {
      orderId: 'order_abc123xyz',
      sessionId: mockSessionId,
      items: mockCart.items,
      subtotal: 100,
      discount: 0,
      total: 100,
      status: 'pending',
      createdAt: '2026-05-01T12:00:00.000Z',
    };

    cartApi.createOrder.mockResolvedValue(order);

    render(
      <CheckoutButton
        sessionId={mockSessionId}
        cart={mockCart}
        onSuccess={mockOnSuccess}
      />
    );

    const checkoutBtn = screen.getByTestId('checkout-btn');
    fireEvent.click(checkoutBtn);

    await waitFor(() => {
      expect(cartApi.createOrder).toHaveBeenCalledWith(mockSessionId);
      expect(screen.getByTestId('checkout-success')).toBeInTheDocument();
      expect(screen.getByTestId('order-id')).toHaveTextContent('order_abc123xyz');
      expect(mockOnSuccess).toHaveBeenCalledWith(order);
    });
  });

  it('should display order amount after successful checkout', async () => {
    const order = {
      orderId: 'order_123',
      sessionId: mockSessionId,
      items: mockCart.items,
      subtotal: 100,
      discount: 0,
      total: 100,
      status: 'pending',
    };

    cartApi.createOrder.mockResolvedValue(order);

    render(
      <CheckoutButton
        sessionId={mockSessionId}
        cart={mockCart}
        onSuccess={mockOnSuccess}
      />
    );

    fireEvent.click(screen.getByTestId('checkout-btn'));

    await waitFor(() => {
      expect(screen.getByText('$100.00')).toBeInTheDocument();
    });
  });

  it('should display error message on checkout failure', async () => {
    cartApi.createOrder.mockRejectedValue(
      new Error('Cannot create order: cart is empty')
    );

    render(
      <CheckoutButton
        sessionId={mockSessionId}
        cart={mockCart}
        onSuccess={mockOnSuccess}
      />
    );

    const checkoutBtn = screen.getByTestId('checkout-btn');
    fireEvent.click(checkoutBtn);

    await waitFor(() => {
      expect(screen.getByTestId('checkout-error')).toHaveTextContent(
        'Cannot create order: cart is empty'
      );
    });
  });

  it('should display API error as inline message', async () => {
    cartApi.createOrder.mockRejectedValue(
      new Error('Network error')
    );

    render(
      <CheckoutButton
        sessionId={mockSessionId}
        cart={mockCart}
        onSuccess={mockOnSuccess}
      />
    );

    fireEvent.click(screen.getByTestId('checkout-btn'));

    await waitFor(() => {
      const errorDiv = screen.getByTestId('checkout-error');
      expect(errorDiv).toBeVisible();
      expect(errorDiv).toHaveTextContent('Network error');
    });
  });

  it('should show loading state during checkout', async () => {
    const order = { orderId: 'order_123' };
    cartApi.createOrder.mockImplementation(
      () => new Promise(resolve => setTimeout(() => resolve(order), 100))
    );

    render(
      <CheckoutButton
        sessionId={mockSessionId}
        cart={mockCart}
        onSuccess={mockOnSuccess}
      />
    );

    const checkoutBtn = screen.getByTestId('checkout-btn');
    fireEvent.click(checkoutBtn);

    expect(screen.getByTestId('checkout-btn')).toHaveTextContent('Processing...');

    await waitFor(() => {
      expect(screen.getByTestId('checkout-success')).toBeInTheDocument();
    });
  });
});
