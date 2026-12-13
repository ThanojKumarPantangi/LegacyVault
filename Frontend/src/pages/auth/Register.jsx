import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { registerUser, clearError } from "../../features/auth/authSlice.js";
import Input from "../../components/common/Input.jsx";
import Button from "../../components/common/Button.jsx";
import AlertBanner from "../../components/common/AlertBanner.jsx";
import { CheckCircle2, User, Mail, Lock } from "lucide-react";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [success, setSuccess] = useState(false);

  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);

  const validate = () => {
    const errors = {};
    if (!name.trim()) errors.name = "Full name is required";
    if (!email.trim()) errors.email = "Email address is required";
    else if (!/\S+@\S+\.\S+/.test(email)) errors.email = "Enter a valid email address";
    if (!password) errors.password = "Password is required";
    else if (password.length < 6) errors.password = "Password must be at least 6 characters";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(clearError());
    if (!validate()) return;

    const result = await dispatch(registerUser({ name, email, password, role: "USER" }));
    if (registerUser.fulfilled.match(result)) {
      setSuccess(true);
    }
  };

  if (success) {
    return (
      <div className="text-center flex flex-col items-center py-2">
        <div className="w-11 h-11 rounded-xl bg-[var(--status-success-tint)] text-[var(--status-success)] border border-[var(--status-success-border)] flex items-center justify-center mb-4">
          <CheckCircle2 className="w-5.5 h-5.5" />
        </div>
        <h2 className="font-display text-2xl font-medium text-[var(--text-primary)] tracking-tight">
          Verification link sent
        </h2>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-2 mb-6 leading-relaxed max-w-sm">
          We sent an activation link to <strong className="text-[var(--text-primary)]">{email}</strong>.
          Confirm your address from your inbox before signing in.
        </p>
        <Link to="/login" className="w-full">
          <Button className="w-full" size="md">
            Continue to sign in
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="font-display text-2xl font-medium text-[var(--text-primary)] tracking-tight">
          Create your vault account
        </h2>
        <p className="text-xs text-[var(--text-secondary)] mt-1">
          Set up encrypted asset storage and continuity rules.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <AlertBanner tone="error">{error}</AlertBanner>}

        <Input
          label="Full name"
          type="text"
          id="name"
          icon={User}
          placeholder="e.g. Eleanor Vance"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={fieldErrors.name}
          required
        />

        <Input
          label="Email address"
          type="email"
          id="email"
          icon={Mail}
          placeholder="eleanor@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldErrors.email}
          required
        />

        <Input
          label="Master password"
          type="password"
          id="password"
          icon={Lock}
          placeholder="At least 6 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldErrors.password}
          helperText="Minimum 6 characters required to protect your vault access."
          required
        />

        <div className="pt-1">
          <Button type="submit" loading={loading} className="w-full" size="md">
            Create account
          </Button>
        </div>

        <div className="text-center text-xs text-[var(--text-secondary)] pt-4 border-t border-[var(--border-subtle)]">
          Already registered?{" "}
          <Link
            to="/login"
            onClick={() => dispatch(clearError())}
            className="text-[var(--accent-primary-ink)] hover:underline font-medium"
          >
            Sign in
          </Link>
        </div>
      </form>
    </div>
  );
};

export default Register;
