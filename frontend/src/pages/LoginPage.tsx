import React from 'react';

type LoginPageProps = {
  email: string;
  password: string;
  isBusy: boolean;
  error?: string;
  onEmailChange: (v: string) => void;
  onPasswordChange: (v: string) => void;
  onSubmit: () => void;
};

function ShopIcon() {
  return (
    <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 9m5-9v9m4-9v9m4-9l2 9" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}

export function LoginPage(props: LoginPageProps) {
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    props.onSubmit();
  }

  return (
    <div className="auth-layout">
      {/* Left visual panel */}
      <div className="auth-visual">
        <div className="auth-visual-icon">
          <svg width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="#fff" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 9m5-9v9m4-9v9m4-9l2 9" />
          </svg>
        </div>
        <div>
          <h2>Welcome Back!</h2>
          <p>Sign in to continue your shopping experience with saga-verified orders.</p>
        </div>
        <div className="auth-visual-perks">
          <div className="auth-visual-perk">
            <div className="perk-check"><CheckIcon /></div>
            <span>Real-time order tracking via Saga</span>
          </div>
          <div className="auth-visual-perk">
            <div className="perk-check"><CheckIcon /></div>
            <span>Secure payment with auto-compensation</span>
          </div>
          <div className="auth-visual-perk">
            <div className="perk-check"><CheckIcon /></div>
            <span>10,000+ products at best prices</span>
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="auth-form-panel">
        <div className="auth-form-box">
          <div className="auth-form-logo">
            <div className="auth-logo-mark">
              <ShopIcon />
            </div>
            <span style={{ fontFamily: 'Rubik, sans-serif', fontWeight: 800, fontSize: '1.2rem' }}>
              XBrain<span style={{ fontWeight: 400, opacity: 0.6 }}>Shop</span>
            </span>
          </div>

          <h1 className="auth-form-heading">Sign in</h1>
          <p className="auth-form-sub">Enter your credentials to access your account.</p>

          {props.error && (
            <div className="alert alert-error" role="alert" style={{ marginBottom: '1rem' }}>
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ flexShrink: 0 }}>
                <circle cx="12" cy="12" r="10" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01" />
              </svg>
              <span>{props.error}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                className="form-input"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={props.email}
                onChange={(e) => props.onEmailChange(e.target.value)}
                disabled={props.isBusy}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">Password</label>
              <input
                id="login-password"
                className="form-input"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={props.password}
                onChange={(e) => props.onPasswordChange(e.target.value)}
                disabled={props.isBusy}
                required
              />
            </div>

            <button
              type="submit"
              className={`btn btn-primary btn-full btn-lg${props.isBusy ? ' btn-loading' : ''}`}
              disabled={props.isBusy || !props.email || !props.password}
              style={{ marginTop: '0.25rem' }}
            >
              {props.isBusy ? '' : 'Sign In'}
            </button>
          </form>

          <p className="auth-footer">
            Don&apos;t have an account?{' '}
            <a className="auth-link" href="/register">Create one free</a>
          </p>
        </div>
      </div>
    </div>
  );
}
