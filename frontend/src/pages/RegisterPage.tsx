import React from 'react';

type RegisterPageProps = {
  name: string;
  email: string;
  password: string;
  isBusy: boolean;
  error?: string;
  onNameChange: (v: string) => void;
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

export function RegisterPage(props: RegisterPageProps) {
  const passwordTooShort = props.password.length > 0 && props.password.length < 6;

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
            <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
          </svg>
        </div>
        <div>
          <h2>Join XBrain Shop</h2>
          <p>Create your free account and start shopping with confidence.</p>
        </div>
        <div className="auth-visual-perks">
          <div className="auth-visual-perk">
            <div className="perk-check"><CheckIcon /></div>
            <span>Free account, no credit card needed</span>
          </div>
          <div className="auth-visual-perk">
            <div className="perk-check"><CheckIcon /></div>
            <span>Saga-verified distributed checkout</span>
          </div>
          <div className="auth-visual-perk">
            <div className="perk-check"><CheckIcon /></div>
            <span>Full order history & tracking</span>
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

          <h1 className="auth-form-heading">Create your account</h1>
          <p className="auth-form-sub">Fill in the details below to get started.</p>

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
              <label className="form-label" htmlFor="reg-name">Full name</label>
              <input
                id="reg-name"
                className="form-input"
                type="text"
                autoComplete="name"
                placeholder="John Doe"
                value={props.name}
                onChange={(e) => props.onNameChange(e.target.value)}
                disabled={props.isBusy}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">Email address</label>
              <input
                id="reg-email"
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
              <label className="form-label" htmlFor="reg-password">Password</label>
              <input
                id="reg-password"
                className="form-input"
                type="password"
                autoComplete="new-password"
                placeholder="Minimum 6 characters"
                value={props.password}
                onChange={(e) => props.onPasswordChange(e.target.value)}
                disabled={props.isBusy}
                required
                minLength={6}
              />
              {passwordTooShort && (
                <span className="form-hint" style={{ color: 'var(--warning)' }}>
                  Password must be at least 6 characters.
                </span>
              )}
            </div>

            <button
              type="submit"
              className={`btn btn-primary btn-full btn-lg${props.isBusy ? ' btn-loading' : ''}`}
              disabled={props.isBusy || !props.name || !props.email || props.password.length < 6}
              style={{ marginTop: '0.25rem' }}
            >
              {props.isBusy ? '' : 'Create Account'}
            </button>
          </form>

          <p className="auth-footer">
            Already have an account?{' '}
            <a className="auth-link" href="/login">Sign in</a>
          </p>
        </div>
      </div>
    </div>
  );
}
