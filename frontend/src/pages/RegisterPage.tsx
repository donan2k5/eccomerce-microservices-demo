type RegisterPageProps = {
  name: string;
  email: string;
  password: string;
  isBusy?: boolean;
  onNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: () => void;
};

export function RegisterPage(props: RegisterPageProps) {
  const canSubmit =
    props.name.trim().length > 0 && props.email.trim().length > 0 && props.password.trim().length >= 6;

  return (
    <section className="panel">
      <div className="section-heading">
        <span className="eyebrow">Identity</span>
        <h2>Create account</h2>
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
          <span>Name</span>
          <input
            autoComplete="name"
            placeholder="John Doe"
            value={props.name}
            onChange={(event) => props.onNameChange(event.target.value)}
          />
        </label>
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
            autoComplete="new-password"
            placeholder="At least 6 characters"
            value={props.password}
            onChange={(event) => props.onPasswordChange(event.target.value)}
          />
        </label>
        <button className="ghost" type="submit" disabled={!canSubmit || props.isBusy}>
          {props.isBusy ? 'Creating...' : 'Register'}
        </button>
      </form>
    </section>
  );
}
