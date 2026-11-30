import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { MAX_EMAIL_LENGTH } from '../../../../shared/src/constants/limits.js';
import { requestPasswordReset } from '../../api/api';
import Button from '../../shared/components/Button';
import Card from '../../shared/components/Card';
import FormInput from '../../shared/components/FormInput';
import InlineAlert from '../../shared/components/InlineAlert';
import Spinner from '../../shared/components/Spinner';
import ValidationHint from '../../shared/components/ValidationHint';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SUCCESS_MESSAGE =
  'If an account exists for that email, a password reset link will be sent shortly.';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const { mutate, isPending, isError, error, isSuccess, reset } = useMutation({
    mutationFn: requestPasswordReset,
  });
  const normalizedEmail = email.trim();
  const isEmailValid =
    normalizedEmail.length <= MAX_EMAIL_LENGTH &&
    EMAIL_PATTERN.test(normalizedEmail);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (isPending || !isEmailValid) return;
    mutate(normalizedEmail);
  };

  return (
    <div className="flex min-h-screen items-center justify-center">
      <Card>
        <div className="flex w-96 flex-col gap-6">
          <h1 className="pt-3 text-center text-2xl font-semibold">
            Forgot password
          </h1>
          <p>Enter your account email and we’ll send you a reset link.</p>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="relative">
              <FormInput
                label="Email"
                value={email}
                setValue={(value) => {
                  reset();
                  setEmail(value);
                }}
                type="email"
                id="forgot-email"
                required
                maxLength={MAX_EMAIL_LENGTH}
              />
              {normalizedEmail && !isEmailValid && (
                <ValidationHint message="Enter a valid email address." />
              )}
            </div>
            {isError && (
              <InlineAlert
                type="error"
                message={
                  error instanceof Error
                    ? error.message
                    : 'Unable to request a password reset. Try again.'
                }
              />
            )}
            {isSuccess && (
              <InlineAlert type="success" message={SUCCESS_MESSAGE} />
            )}
            <div className="flex flex-col items-center gap-4 pt-6">
              <Button
                label={
                  <span className="flex items-center justify-center gap-2">
                    Send reset link
                    {isPending && (
                      <Spinner size={18} label="Sending reset link" />
                    )}
                  </span>
                }
                buttonProps={{ type: 'submit' }}
                disabled={!isEmailValid || isPending}
              />
              <Link
                to="/login"
                className="underline text-darkBeige hover:text-mediumBeige"
              >
                Back to login
              </Link>
            </div>
          </form>
        </div>
      </Card>
    </div>
  );
};

export default ForgotPassword;
