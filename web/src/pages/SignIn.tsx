import { useId, useState, type FormEvent } from 'react';
import { Eye, EyeOff, Shield } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { ApiError } from '../lib/api';

export interface SignInProps {
  onSubmit: (email: string, password: string) => Promise<void>;
  showDemoHint?: boolean;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function SignIn({ onSubmit, showDemoHint = import.meta.env.DEV }: SignInProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const emailId = useId();
  const pwId = useId();

  async function submit(e: FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (!EMAIL_RE.test(email.trim())) next.email = 'Enter a valid email address.';
    if (!password) next.password = 'Enter your password.';
    setErrors(next);
    setFormError(null);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      await onSubmit(email.trim(), password);
    } catch (err) {
      if (err instanceof ApiError && err.status === 429) {
        setFormError('Too many sign-in attempts. Wait a few minutes and try again.');
      } else if (err instanceof ApiError && err.status === 401) {
        setFormError('Invalid email or password.');
      } else if (err instanceof ApiError) {
        setFormError(err.message);
      } else {
        setFormError('Sign-in failed. Try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  const input =
    'h-10 w-full rounded-md border border-border bg-bg px-3 text-sm placeholder:text-muted aria-[invalid=true]:border-danger';

  return (
    <div className="flex min-h-full items-center justify-center p-6">
      <div className="w-full max-w-sm rounded-xl border border-border bg-surface p-8 shadow-xl">
        <div className="mb-6 flex items-center gap-2">
          <Shield aria-hidden className="size-6 text-primary" />
          <span className="text-lg font-semibold">CyberShield</span>
        </div>
        <h1 className="mb-1 text-xl font-semibold">Sign in</h1>
        <p className="mb-6 text-sm text-muted">Security monitoring console</p>

        {formError && (
          <div role="alert" className="mb-4 rounded-md border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
            {formError}
          </div>
        )}

        <form noValidate onSubmit={submit} className="space-y-4">
          <div>
            <label htmlFor={emailId} className="mb-1 block text-sm font-medium">
              Email
            </label>
            <input
              id={emailId}
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? `${emailId}-err` : undefined}
              className={input}
            />
            {errors.email && (
              <p id={`${emailId}-err`} className="mt-1 text-xs text-danger">
                {errors.email}
              </p>
            )}
          </div>
          <div>
            <label htmlFor={pwId} className="mb-1 block text-sm font-medium">
              Password
            </label>
            <div className="relative">
              <input
                id={pwId}
                type={show ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={!!errors.password}
                aria-describedby={errors.password ? `${pwId}-err` : undefined}
                className={`${input} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                aria-label={show ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted hover:text-text"
              >
                {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
            {errors.password && (
              <p id={`${pwId}-err`} className="mt-1 text-xs text-danger">
                {errors.password}
              </p>
            )}
          </div>
          <Button type="submit" loading={loading} className="w-full">
            Sign in
          </Button>
        </form>

        {showDemoHint && (
          <p className="mt-6 rounded-md border border-border bg-elevated p-3 text-xs text-muted">
            Local demo only — admin@cybershield.local / admin-demo-local-1 (also analyst@ and viewer@, see README). Never
            use these accounts outside your machine.
          </p>
        )}
      </div>
    </div>
  );
}
