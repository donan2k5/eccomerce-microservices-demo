import { Link } from 'react-router-dom';

type LoginPageProps = {
  email: string;
  password: string;
  isBusy?: boolean;
  error?: string;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: () => void;
};

export function LoginPage(props: LoginPageProps) {
  const canSubmit = props.email.trim().length > 0 && props.password.trim().length > 0;

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-mark">
            <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="#fff" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 9m5-9v9m4-9v9m4-9l2 9" />
            </svg>
          </div>
          <h2>Sign in to XBrain Shop</h2>
          <p>Welcome back! Enter your credentials to continue.</p>
        </div>

        <form
          className="auth-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (canSubmit && !props.isBusy) props.onSubmit();
          }}
        >
          <div className="form-group">
            <label htmlFor="login-email">Email address</label>
            <input
              id="login-email"
              className="form-input"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={props.email}
              onChange={(e) => props.onEmailChange(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              className="form-input"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={props.password}
              onChange={(e) => props.onPasswordChange(e.target.value)}
            />
          </div>

            {props.error && (
            <div className="alert alert-error" role="alert">
              <svg className="alert-icon" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <circle cx="12" cy="12" r="10" /><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01" />
              </svg>
              {props.error}
            </div>
          )}

          <div className="auth-submit">
            <button
              className="btn btn-primary btn-full btn-lg"
              type="submit"
              disabled={!canSubmit || props.isBusy}
            >
              {props.isBusy ? 'Signing in...' : 'Sign In'}
            </button>
          </div>
        </form>

        <div className="auth-footer">
          Don&apos;t have an account?{' '}
          <Link className="auth-link" to="/register">Register now</Link>
        </div>
      </div>
    </div>
  );
}
