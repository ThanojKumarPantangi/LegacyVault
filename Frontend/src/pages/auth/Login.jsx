import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { loginUser, clearError } from "../../features/auth/authSlice.js";
import apiClient from "../../services/apiClient.js";
import Input from "../../components/common/Input.jsx";
import Button from "../../components/common/Button.jsx";
import AlertBanner from "../../components/common/AlertBanner.jsx";
import { Mail, Lock } from "lucide-react";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [resendStatus, setResendStatus] = useState("");
  const [cooldown, setCooldown] = useState(0);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const validate = () => {
    const errors = {};
    if (!email) errors.email = "Email address is required";
    else if (!/\S+@\S+\.\S+/.test(email)) errors.email = "Enter a valid email address";
    if (!password) errors.password = "Password is required";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(clearError());
    setResendStatus("");
    if (!validate()) return;

    const result = await dispatch(loginUser({ email, password }));
    if (loginUser.fulfilled.match(result)) {
      const user = result.payload.user;
      if (user.role === "ADMIN") navigate("/admin/dashboard");
      else navigate("/user/dashboard");
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || !email) return;

    setResendStatus("loading");
    try {
      await apiClient.post("/auth/resend-verification", { email });
      setResendStatus("success");
      setCooldown(60);
    } catch (_err) {
      setResendStatus("error");
    }
  };

  const isUnverified =
    error && (error.toLowerCase().includes("verify") || error.toLowerCase().includes("verified"));

  return (
    <div>
      <div className="mb-6">
        <h2 className="font-display text-2xl font-medium text-[var(--text-primary)] tracking-tight">
          Sign in to your vault
        </h2>
        <p className="text-xs text-[var(--text-secondary)] mt-1">
          Access your encrypted assets, nominees, and inheritance policies.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <AlertBanner tone="error">
            <span>{error}</span>
            {isUnverified && (
              <div className="mt-2">
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={cooldown > 0 || resendStatus === "loading"}
                  className={`font-semibold underline transition-colors cursor-pointer text-xs ${
                    cooldown > 0
                      ? "text-[var(--text-muted)]"
                      : "text-[var(--accent-primary-ink)] hover:opacity-80"
                  }`}
                >
                  {cooldown > 0 ? `Resend email in ${cooldown}s` : "Resend verification email"}
                </button>
              </div>
            )}
          </AlertBanner>
        )}

        {resendStatus === "success" && (
          <AlertBanner tone="success">
            Verification link sent. Check your inbox to activate your account.
          </AlertBanner>
        )}

        {resendStatus === "error" && (
          <AlertBanner tone="error">
            Unable to resend the verification email. Please verify the address and try again.
          </AlertBanner>
        )}

        <Input
          label="Email address"
          type="email"
          id="email"
          icon={Mail}
          placeholder="name@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldErrors.email}
          required
        />

        <Input
          label="Password"
          type="password"
          id="password"
          icon={Lock}
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldErrors.password}
          required
        />

        <div className="flex items-center justify-between text-xs pt-0.5">
          <Link
            to="/register"
            onClick={() => dispatch(clearError())}
            className="text-[var(--accent-primary-ink)] hover:underline font-medium"
          >
            Create an account
          </Link>
          <Link
            to="/forgot-password"
            onClick={() => dispatch(clearError())}
            className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            Forgot password?
          </Link>
        </div>

        <Button type="submit" loading={loading} className="w-full mt-2" size="md">
          Sign in
        </Button>

        <div className="pt-2 text-center border-t border-[var(--border-subtle)]">
          <Link
            to="/recover-release"
            className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            Nominee lost a release email? <span className="text-[var(--accent-primary-ink)] font-medium hover:underline">Recover link</span>
          </Link>
        </div>
      </form>
    </div>
  );
};

export default Login;
