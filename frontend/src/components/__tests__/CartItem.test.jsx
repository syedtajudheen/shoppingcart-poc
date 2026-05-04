// import React from 'react';
import { beforeEach, describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import CartItem from '../CartItem';
import * as cartApi from '../../services/cartApi';

vi.mock('../../services/cartApi');

describe('CartItem Component', () => {
  const mockItem = {
    itemId: 'item_123',
    productId: 'prod-1',
    quantity: 2,
    price: 50,
    lineTotal: 100,
  };

  const mockSessionId = 'session_123';
  const mockOnUpdate = vi.fn();
  const mockOnRemove = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render cart item with quantity controls', () => {
    render(
      <CartItem
        sessionId={mockSessionId}
        item={mockItem}
        onUpdate={mockOnUpdate}
        onRemove={mockOnRemove}
      />
    );

    expect(screen.getByTestId('cart-item')).toBeInTheDocument();
    expect(screen.getByText('prod-1')).toBeInTheDocument();
    expect(screen.getByTestId('quantity-input')).toHaveValue(2);
  });

  it('should display price and line total', () => {
    render(
      <CartItem
        sessionId={mockSessionId}
        item={mockItem}
        onUpdate={mockOnUpdate}
        onRemove={mockOnRemove}
      />
    );

    expect(screen.getByText('$50.00 each')).toBeInTheDocument();
    expect(screen.getByText('Line Total: $100.00')).toBeInTheDocument();
  });

  it('should increase quantity with + button', async () => {
    const updatedCart = { ...mockItem, quantity: 3, lineTotal: 150 };
    cartApi.updateItemQuantity.mockResolvedValue(updatedCart);

    render(
      <CartItem
        sessionId={mockSessionId}
        item={mockItem}
        onUpdate={mockOnUpdate}
        onRemove={mockOnRemove}
      />
    );

    const increaseBtn = screen.getByTestId('increase-qty');
    fireEvent.click(increaseBtn);

    await waitFor(() => {
      expect(cartApi.updateItemQuantity).toHaveBeenCalledWith(
        mockSessionId,
        'item_123',
        3
      );
      expect(mockOnUpdate).toHaveBeenCalledWith(updatedCart);
    });
  });

  it('should decrease quantity with - button', async () => {
    const updatedCart = { ...mockItem, quantity: 1, lineTotal: 50 };
    cartApi.updateItemQuantity.mockResolvedValue(updatedCart);

    render(
      <CartItem
        sessionId={mockSessionId}
        item={mockItem}
        onUpdate={mockOnUpdate}
        onRemove={mockOnRemove}
      />
    );

    const decreaseBtn = screen.getByTestId('decrease-qty');
    fireEvent.click(decreaseBtn);

    await waitFor(() => {
      expect(cartApi.updateItemQuantity).toHaveBeenCalledWith(
        mockSessionId,
        'item_123',
        1
      );
    });
  });

  it('should disable - button at quantity 1', () => {
    const singleItem = { ...mockItem, quantity: 1 };
    render(
      <CartItem
        sessionId={mockSessionId}
        item={singleItem}
        onUpdate={mockOnUpdate}
        onRemove={mockOnRemove}
      />
    );

    const decreaseBtn = screen.getByTestId('decrease-qty');
    expect(decreaseBtn).toBeDisabled();
  });

  it('should disable + button at quantity 10', () => {
    const maxItem = { ...mockItem, quantity: 10 };
    render(
      <CartItem
        sessionId={mockSessionId}
        item={maxItem}
        onUpdate={mockOnUpdate}
        onRemove={mockOnRemove}
      />
    );

    const increaseBtn = screen.getByTestId('increase-qty');
    expect(increaseBtn).toBeDisabled();
  });

  it('should remove item when remove button clicked', async () => {
    const emptyCart = { items: [] };
    cartApi.removeItemFromCart.mockResolvedValue(emptyCart);

    render(
      <CartItem
        sessionId={mockSessionId}
        item={mockItem}
        onUpdate={mockOnUpdate}
        onRemove={mockOnRemove}
      />
    );

    const removeBtn = screen.getByTestId('remove-item');
    fireEvent.click(removeBtn);

    await waitFor(() => {
      expect(cartApi.removeItemFromCart).toHaveBeenCalledWith(
        mockSessionId,
        'item_123'
      );
      expect(mockOnRemove).toHaveBeenCalledWith(emptyCart);
    });
  });

  it('should display error message on API failure', async () => {
    cartApi.updateItemQuantity.mockRejectedValue(
      new Error('Failed to update item')
    );

    render(
      <CartItem
        sessionId={mockSessionId}
        item={mockItem}
        onUpdate={mockOnUpdate}
        onRemove={mockOnRemove}
      />
    );

    const increaseBtn = screen.getByTestId('increase-qty');
    fireEvent.click(increaseBtn);

    await waitFor(() => {
      expect(screen.getByTestId('item-error')).toHaveTextContent(
        'Failed to update item'
      );
    });
  });
});
