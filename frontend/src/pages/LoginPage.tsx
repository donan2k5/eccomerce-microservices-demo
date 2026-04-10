type LoginPageProps = {
  email: string;
  password: string;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: () => void;
};

export function LoginPage(props: LoginPageProps) {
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
      <div className="form-grid">
        <label>
          <span>Email</span>
          <input value={props.email} onChange={(event) => props.onEmailChange(event.target.value)} />
        </label>
        <label>
          <span>Password</span>
          <input
            type="password"
            value={props.password}
            onChange={(event) => props.onPasswordChange(event.target.value)}
          />
        </label>
        <button onClick={props.onSubmit}>Login</button>
      </div>
    </section>
  );
}
