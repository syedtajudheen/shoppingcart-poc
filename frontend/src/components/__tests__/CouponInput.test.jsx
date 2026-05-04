import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import CouponInput from '../CouponInput';
import * as cartApi from '../../services/cartApi';

vi.mock('../../services/cartApi');

describe('CouponInput Component', () => {
  const mockSessionId = 'session_123';
  const mockOnApply = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render coupon input and button', () => {
    render(
      <CouponInput sessionId={mockSessionId} onApply={mockOnApply} />
    );
    expect(screen.getByPlaceholderText('Enter coupon code')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /apply/i })).toBeInTheDocument();
  });

  it('should show success message on valid coupon', async () => {
    cartApi.applyCoupon.mockResolvedValue({ discount: 10 });
    render(<CouponInput sessionId={mockSessionId} onApply={mockOnApply} />);
    fireEvent.change(screen.getByPlaceholderText('Enter coupon code'), { target: { value: 'SAVE10' } });
    fireEvent.click(screen.getByRole('button', { name: /apply/i }));
    await waitFor(() => {
      expect(screen.getByText(/coupon applied/i)).toBeInTheDocument();
    });
  });

  it('should show error message on invalid coupon', async () => {
    cartApi.applyCoupon.mockRejectedValue(new Error('Invalid coupon'));
    render(<CouponInput sessionId={mockSessionId} onApply={mockOnApply} />);
    fireEvent.change(screen.getByPlaceholderText('Enter coupon code'), { target: { value: 'BADCODE' } });
    fireEvent.click(screen.getByRole('button', { name: /apply/i }));
    await waitFor(() => {
      expect(screen.getByText(/invalid|unknown coupon/i)).toBeInTheDocument();
    });
  });
});
