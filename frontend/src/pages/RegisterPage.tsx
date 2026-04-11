import { Link } from 'react-router-dom';

type RegisterPageProps = {
  name: string;
  email: string;
  password: string;
  isBusy?: boolean;
  error?: string;
  onNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: () => void;
};

export function RegisterPage(props: RegisterPageProps) {
  const canSubmit =
    props.name.trim().length > 0 &&
    props.email.trim().length > 0 &&
    props.password.trim().length >= 6;

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-mark">
            <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="#fff" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <h2>Create your account</h2>
          <p>Join XBrain Shop to start shopping today.</p>
        </div>

        <form
          className="auth-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (canSubmit && !props.isBusy) props.onSubmit();
          }}
        >
          <div className="form-group">
            <label htmlFor="reg-name">Full name</label>
            <input
              id="reg-name"
              className="form-input"
              autoComplete="name"
              placeholder="John Doe"
              value={props.name}
              onChange={(e) => props.onNameChange(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-email">Email address</label>
            <input
              id="reg-email"
              className="form-input"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={props.email}
              onChange={(e) => props.onEmailChange(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-password">Password</label>
            <input
              id="reg-password"
              className="form-input"
              type="password"
              autoComplete="new-password"
              placeholder="At least 6 characters"
              value={props.password}
              onChange={(e) => props.onPasswordChange(e.target.value)}
            />
            {props.password.length > 0 && props.password.length < 6 && (
              <span style={{ fontSize: '0.78rem', color: 'var(--danger)' }}>
                Password must be at least 6 characters
              </span>
            )}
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
              {props.isBusy ? 'Creating account...' : 'Create Account'}
            </button>
          </div>
        </form>

        <div className="auth-footer">
          Already have an account?{' '}
          <Link className="auth-link" to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
