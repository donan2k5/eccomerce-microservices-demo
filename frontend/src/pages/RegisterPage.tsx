type RegisterPageProps = {
  name: string;
  email: string;
  password: string;
  onNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: () => void;
};

export function RegisterPage(props: RegisterPageProps) {
  return (
    <section className="panel">
      <div className="section-heading">
        <span className="eyebrow">Identity</span>
        <h2>Create account</h2>
      </div>
      <div className="form-grid">
        <label>
          <span>Name</span>
          <input value={props.name} onChange={(event) => props.onNameChange(event.target.value)} />
        </label>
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
        <button className="ghost" onClick={props.onSubmit}>
          Register
        </button>
      </div>
    </section>
  );
}
