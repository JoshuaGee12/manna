import { useEffect, useState } from "react";
import Brand from "../components/Brand";
import { Field } from "../components/ui";
import { GOOGLE_LOGIN_URL, fetchGoogleEnabled } from "../lib/session";

const GOOGLE_ERRORS = {
  not_approved: "This Google account does not have access to Manna.",
  cancelled: "Google sign-in was cancelled.",
  failed: "Google sign-in did not work. Please try again.",
};

// The backend adds ?login_error=... when Google sign-in fails.
const readGoogleError = () => {
  const reason = new URLSearchParams(window.location.search).get("login_error");
  return reason ? GOOGLE_ERRORS[reason] || GOOGLE_ERRORS.failed : "";
};

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

function Login({ onSignIn }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(readGoogleError);
  const [busy, setBusy] = useState(false);
  const [googleEnabled, setGoogleEnabled] = useState(false);

  useEffect(() => {
    // The message is already on screen; keep it from returning on refresh.
    if (new URLSearchParams(window.location.search).has("login_error")) {
      window.history.replaceState(null, "", "/");
    }
    fetchGoogleEnabled().then(setGoogleEnabled);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      await onSignIn(email, password);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Can't reach the server. Is the backend running?",
      );
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen grid place-items-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="flex justify-center mb-6">
          <Brand />
        </div>

        <form onSubmit={handleSubmit} className="card p-6 space-y-4">
          <h1 className="text-xl font-semibold tracking-tight">Sign in</h1>

          <Field label="Email">
            <input
              type="email"
              name="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
              className="input"
            />
          </Field>

          <Field label="Password">
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="input"
            />
          </Field>

          {error && (
            <p
              role="alert"
              className="rounded-[10px] bg-danger-soft px-4 py-3 text-sm text-danger-ink"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="btn btn-primary w-full"
          >
            {busy ? "Signing in" : "Sign in"}
          </button>

          {googleEnabled && (
            <>
              <div className="flex items-center gap-3 text-[13px] text-ink-soft">
                <span className="h-px flex-1 bg-line" />
                or
                <span className="h-px flex-1 bg-line" />
              </div>
              <a href={GOOGLE_LOGIN_URL} className="btn btn-secondary w-full">
                <GoogleLogo />
                Continue with Google
              </a>
            </>
          )}
        </form>
      </div>
    </main>
  );
}

export default Login;
