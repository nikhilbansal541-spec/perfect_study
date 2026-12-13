import { useState } from 'react';
import {
  getStoredUsers,
  hashPassword,
  saveCurrentUser,
  saveStoredUsers,
} from '../utils/auth.js';

export function LoginPage({ onAuthSuccess, onNavigate }) {
  const [mode, setMode] = useState('login');
  const [statusMessage, setStatusMessage] = useState(null);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setStatusMessage(null);
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    const email = loginEmail.trim().toLowerCase();
    const users = getStoredUsers();
    const user = users.find((entry) => entry.email === email);
    const passwordHash = await hashPassword(loginPassword);

    if (!user || user.passwordHash !== passwordHash) {
      setStatusMessage({
        text: 'Email or password is incorrect. If you are new, create an account first.',
        success: false,
      });
      return;
    }

    const currentUser = { name: user.name, email: user.email };
    saveCurrentUser(currentUser);
    onAuthSuccess(currentUser);
    setStatusMessage({
      text: 'Login successful. Welcome back!',
      success: true,
    });
    window.setTimeout(() => onNavigate('home'), 500);
  };

  const handleSignup = async (event) => {
    event.preventDefault();
    const name = signupName.trim();
    const email = signupEmail.trim().toLowerCase();

    if (signupPassword.length < 6) {
      setStatusMessage({
        text: 'Use a password with at least 6 characters.',
        success: false,
      });
      return;
    }

    const users = getStoredUsers();
    if (users.some((entry) => entry.email === email)) {
      setStatusMessage({
        text: 'An account with this email already exists. Please log in.',
        success: false,
      });
      return;
    }

    const passwordHash = await hashPassword(signupPassword);
    const updatedUsers = [...users, { name, email, passwordHash }];
    saveStoredUsers(updatedUsers);

    const currentUser = { name, email };
    saveCurrentUser(currentUser);
    onAuthSuccess(currentUser);
    setStatusMessage({
      text: 'Account created! You are now logged in.',
      success: true,
    });
    window.setTimeout(() => onNavigate('home'), 700);
  };

  return (
    <>
      <section className="hero">
        <div className="container">
          <h1>Welcome to StudyHub</h1>
          <p>
            Sign in to continue learning, or create an account to get started.
          </p>
        </div>
      </section>

      <section className="studyhub-section">
        <div className="container auth-container">
          <div className="auth-tabs" role="tablist" aria-label="Account options">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`btn auth-tab ${
                mode === 'login' ? 'btn-primary active' : 'btn-outline'
              }`}
              onClick={() => switchMode('login')}
            >
              Log In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              className={`btn auth-tab ${
                mode === 'signup' ? 'btn-primary active' : 'btn-outline'
              }`}
              onClick={() => switchMode('signup')}
            >
              Sign Up
            </button>
          </div>

          {statusMessage && (
            <div
              className={
                statusMessage.success ? 'success-box' : 'auth-error-box'
              }
              role="status"
              aria-live="polite"
            >
              {statusMessage.text}
            </div>
          )}

          {mode === 'login' ? (
            <form
              className="studyhub-form auth-form"
              onSubmit={handleLogin}
            >
              <h2>Log In</h2>
              <label htmlFor="loginEmail">Email Address</label>
              <input
                type="email"
                id="loginEmail"
                name="email"
                autoComplete="email"
                required
                value={loginEmail}
                onChange={(event) => setLoginEmail(event.target.value)}
                placeholder="you@example.com"
              />
              <label htmlFor="loginPassword">Password</label>
              <input
                type="password"
                id="loginPassword"
                name="password"
                autoComplete="current-password"
                required
                minLength={6}
                value={loginPassword}
                onChange={(event) => setLoginPassword(event.target.value)}
                placeholder="At least 6 characters"
              />
              <button className="btn btn-primary" type="submit">
                Log In
              </button>
            </form>
          ) : (
            <form
              className="studyhub-form auth-form"
              onSubmit={handleSignup}
            >
              <h2>Create an Account</h2>
              <label htmlFor="signupName">Full Name</label>
              <input
                type="text"
                id="signupName"
                name="name"
                autoComplete="name"
                required
                value={signupName}
                onChange={(event) => setSignupName(event.target.value)}
                placeholder="Your name"
              />
              <label htmlFor="signupEmail">Email Address</label>
              <input
                type="email"
                id="signupEmail"
                name="email"
                autoComplete="email"
                required
                value={signupEmail}
                onChange={(event) => setSignupEmail(event.target.value)}
                placeholder="you@example.com"
              />
              <label htmlFor="signupPassword">Password</label>
              <input
                type="password"
                id="signupPassword"
                name="password"
                autoComplete="new-password"
                required
                minLength={6}
                value={signupPassword}
                onChange={(event) => setSignupPassword(event.target.value)}
                placeholder="At least 6 characters"
              />
              <button className="btn btn-primary" type="submit">
                Create Account
              </button>
            </form>
          )}

          <p className="storage-note">
            Demo project: account records are saved in this browser&apos;s
            localStorage. This is not secure authentication; do not use a real
            or reused password.
          </p>
        </div>
      </section>
    </>
  );
}
