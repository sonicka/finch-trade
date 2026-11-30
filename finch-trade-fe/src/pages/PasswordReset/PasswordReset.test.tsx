import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { requestPasswordReset, resetPassword } from '../../api/api';
import ForgotPassword from './ForgotPassword';
import ResetPassword from './ResetPassword';

vi.mock('../../api/api', () => ({
  requestPasswordReset: vi.fn(),
  resetPassword: vi.fn(),
}));

const renderPage = (page: ReactNode, initialPath = '/') => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialPath]}>{page}</MemoryRouter>
    </QueryClientProvider>,
  );
};

describe('password reset pages', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('requests a reset link with a trimmed email and uses a generic success message', async () => {
    vi.mocked(requestPasswordReset).mockResolvedValue({
      message:
        'If an account exists for that email, a password reset link will be sent shortly.',
    });
    renderPage(<ForgotPassword />);

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: ' user@example.com ' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send reset link' }));

    await waitFor(() => {
      expect(vi.mocked(requestPasswordReset).mock.calls[0][0]).toBe(
        'user@example.com',
      );
    });
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'If an account exists for that email',
    );
  });

  it('shows the shared login validation hint for an invalid email', () => {
    renderPage(<ForgotPassword />);
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'not-an-email' },
    });

    const hint = screen.getByRole('status');
    expect(hint).toHaveTextContent('Enter a valid email address.');
    expect(hint).toHaveClass('absolute', 'top-[calc(100%+2px)]');
    expect(hint.querySelector('[aria-hidden="true"]')).toHaveTextContent('!');
  });

  it('requires matching valid passwords before submitting a reset token', async () => {
    vi.mocked(resetPassword).mockResolvedValue({
      message: 'Your password has been reset.',
    });
    renderPage(<ResetPassword />, '/reset-password?token=secure-token');

    const submit = screen.getByRole('button', { name: 'Update password' });
    fireEvent.change(screen.getByLabelText('New password'), {
      target: { value: 'new-secure-password' },
    });
    fireEvent.change(screen.getByLabelText('Confirm new password'), {
      target: { value: 'different-password' },
    });
    expect(submit).toBeDisabled();
    expect(resetPassword).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText('Confirm new password'), {
      target: { value: 'new-secure-password' },
    });
    fireEvent.click(submit);

    await waitFor(() => {
      expect(resetPassword).toHaveBeenCalledWith(
        'secure-token',
        'new-secure-password',
      );
    });
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Your password has been reset.',
    );
  });

  it('prompts for a new link when the reset token is missing', () => {
    renderPage(<ResetPassword />);

    expect(screen.getByRole('alert')).toHaveTextContent(
      'This reset link is invalid or expired',
    );
    expect(
      screen.getByRole('link', { name: 'Request a new reset link' }),
    ).toHaveAttribute('href', '/forgot-password');
  });
});
