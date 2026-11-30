import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import {
  MAX_PASSWORD_BYTES,
  MIN_PASSWORD_LENGTH,
} from '../../../../shared/src/constants/limits.js';
import { resetPassword } from '../../api/api';
import Button from '../../shared/components/Button';
import Card from '../../shared/components/Card';
import FormInput from '../../shared/components/FormInput';
import InlineAlert from '../../shared/components/InlineAlert';
import Spinner from '../../shared/components/Spinner';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [passwordAgain, setPasswordAgain] = useState('');
  const { mutate, isPending, isError, error, isSuccess, reset } = useMutation({
    mutationFn: (newPassword: string) => resetPassword(token, newPassword),
  });
  const passwordWithinByteLimit =
    new TextEncoder().encode(password).length <= MAX_PASSWORD_BYTES;
  const isFormValid =
    token.length > 0 &&
    password.length >= MIN_PASSWORD_LENGTH &&
    passwordWithinByteLimit &&
    password === passwordAgain;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (isPending || !isFormValid) return;
    mutate(password);
  };

  return (
    <div className="flex min-h-screen items-center justify-center">
      <Card>
        <div className="flex w-96 flex-col gap-6">
          <h1 className="pt-3 text-center text-2xl font-semibold">
            Reset password
          </h1>
          {!token ? (
            <>
              <InlineAlert
                type="error"
                message="This reset link is invalid or expired. Request a new link to continue."
              />
              <Link
                to="/forgot-password"
                className="text-center underline text-darkBeige hover:text-mediumBeige"
              >
                Request a new reset link
              </Link>
            </>
          ) : isSuccess ? (
            <>
              <InlineAlert
                type="success"
                message="Your password has been reset. You can now log in with your new password."
              />
              <Link
                to="/login"
                className="text-center underline text-darkBeige hover:text-mediumBeige"
              >
                Back to login
              </Link>
            </>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <FormInput
                label="New password"
                value={password}
                setValue={(value) => {
                  reset();
                  setPassword(value);
                }}
                type="password"
                id="new-password"
                required
                minLength={MIN_PASSWORD_LENGTH}
              />
              <FormInput
                label="Confirm new password"
                value={passwordAgain}
                setValue={(value) => {
                  reset();
                  setPasswordAgain(value);
                }}
                type="password"
                id="confirm-new-password"
                required
                minLength={MIN_PASSWORD_LENGTH}
              />
              {password && !passwordWithinByteLimit && (
                <InlineAlert
                  type="error"
                  message={`Password must be no more than ${MAX_PASSWORD_BYTES} bytes.`}
                />
              )}
              {passwordAgain && password !== passwordAgain && (
                <InlineAlert type="error" message="Passwords do not match." />
              )}
              {isError && (
                <>
                  <InlineAlert
                    type="error"
                    message={
                      error instanceof Error
                        ? error.message
                        : 'Unable to reset your password. Request a new link.'
                    }
                  />
                  <Link
                    to="/forgot-password"
                    className="text-center underline text-darkBeige hover:text-mediumBeige"
                  >
                    Request a new reset link
                  </Link>
                </>
              )}
              <div className="flex flex-col items-center gap-4">
                <Button
                  label={
                    <span className="flex items-center justify-center gap-2">
                      Update password
                      {isPending && (
                        <Spinner size={18} label="Updating password" />
                      )}
                    </span>
                  }
                  buttonProps={{ type: 'submit' }}
                  disabled={!isFormValid || isPending}
                />
                <Link
                  to="/login"
                  className="underline text-darkBeige hover:text-mediumBeige"
                >
                  Back to login
                </Link>
              </div>
            </form>
          )}
        </div>
      </Card>
    </div>
  );
};

export default ResetPassword;
