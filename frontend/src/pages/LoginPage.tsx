type LoginPageProps = {
  email: string;
  password: string;
  isBusy?: boolean;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: () => void;
};

export function LoginPage(props: LoginPageProps) {
  const canSubmit = props.email.trim().length > 0 && props.password.trim().length > 0;

  return (
    <section className="panel hero-panel">
      <div>
        <span className="eyebrow">Auth Gateway</span>
        <h1>Sign in to orchestrate a checkout saga.</h1>
        <p className="lede">
          Authenticate, browse catalog data, build a cart, and watch order state converge from
          pending to confirmed or compensated.
        </p>
      </div>
      <form
        className="form-grid"
        onSubmit={(event) => {
          event.preventDefault();
          if (canSubmit && !props.isBusy) {
            props.onSubmit();
          }
        }}
      >
        <label>
          <span>Email</span>
          <input
            type="email"
            autoComplete="email"
            placeholder="john@example.com"
            value={props.email}
            onChange={(event) => props.onEmailChange(event.target.value)}
          />
        </label>
        <label>
          <span>Password</span>
          <input
            type="password"
            autoComplete="current-password"
            placeholder="Minimum 6 characters"
            value={props.password}
            onChange={(event) => props.onPasswordChange(event.target.value)}
          />
        </label>
        <button type="submit" disabled={!canSubmit || props.isBusy}>
          {props.isBusy ? 'Signing in...' : 'Login'}
        </button>
      </form>
    </section>
  );
}
