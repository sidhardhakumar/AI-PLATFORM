import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Code2, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { validateEmail, validatePassword } from '../utils/validation';
import { resetPassword } from '../services/authService';

function calculateAge(dobString) {
  if (!dobString) return 0;
  const dob = new Date(dobString);
  const diff = Date.now() - dob.getTime();
  const ageDate = new Date(diff);
  return Math.abs(ageDate.getUTCFullYear() - 1970);
}

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, signUp, googleLogin } = useAuth();

  const [tab, setTab] = useState('login');
  const [role, setRole] = useState('CLIENT');
  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const pwStrength = validatePassword(password);

  const redirectByRole = (userRole) => {
    navigate(userRole === 'PUBLISHER' ? '/publisher/dashboard' : '/client/home', {
      replace: true,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!validateEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (tab === 'signup') {
      if (!fullName.trim()) {
        setError('Full Name is required.');
        return;
      }
      if (!dob) {
        setError('Date of Birth is required.');
        return;
      }
      const age = calculateAge(dob);
      if (age < 7) {
        setError('This platform is for age 7 and above only.');
        return;
      }
      if (!pwStrength.isValid) {
        setError(
          'Password must be at least 8 characters with 1 number and 1 special character.'
        );
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }

      setSubmitting(true);
      try {
        const session = await signUp({
          fullName: fullName.trim(),
          email,
          password,
          role,
          dob,
        });
        redirectByRole(session.role);
      } catch (err) {
        setError(err.message || 'Sign up failed.');
      } finally {
        setSubmitting(false);
      }
    } else {
      if (!password) {
        setError('Please enter your password.');
        return;
      }
      setSubmitting(true);
      try {
        const session = await login({ email, password });
        redirectByRole(session.role);
      } catch (err) {
        setError(err.message || 'Login failed.');
      } finally {
        setSubmitting(false);
      }
    }
  };

  const handleGoogle = async () => {
    setError('');
    setSubmitting(true);
    try {
      const session = await googleLogin(role);
      redirectByRole(session.role);
    } catch (err) {
      setError(err.message || 'Google sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    setError('');
    if (!validateEmail(email)) {
      setError('Enter your email above first to receive a reset link.');
      return;
    }
    await resetPassword(email);
    setInfo('Password reset link sent to your email.');
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#050505] px-4 py-10 text-[#fafafa]">
      <div className="mb-6 w-full max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#a7a6a6] hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Landing
        </Link>
      </div>

      <div className="w-full max-w-md rounded-2xl border border-[#222222] bg-[#111111] p-6 sm:p-8">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-white">
            AI Projects Showcase
          </h1>
          <p className="mt-1 text-xs text-[#a7a6a6]">
            Find. Watch. Book Directly. (Age 7+)
          </p>
        </div>

        <div className="grid grid-cols-2 rounded-full bg-[#1a1a1a] p-1">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setError('');
            }}
            className={`rounded-full py-2 text-xs font-semibold transition-all ${
              tab === 'login' ? 'bg-white text-[#050505]' : 'text-[#a7a6a6]'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('signup');
              setError('');
            }}
            className={`rounded-full py-2 text-xs font-semibold transition-all ${
              tab === 'signup' ? 'bg-white text-[#050505]' : 'text-[#a7a6a6]'
            }`}
          >
            Sign Up
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-400">
            {error}
          </div>
        )}
        {info && (
          <div className="mt-4 rounded-xl border border-green-500/30 bg-green-500/10 px-3.5 py-2.5 text-xs text-green-400">
            {info}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {tab === 'signup' && (
            <>
              <div>
                <label className="block text-xs font-medium text-[#a7a6a6]">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aarav Sharma"
                  className="mt-1 w-full rounded-xl border border-[#222222] bg-[#050505] px-3.5 py-2.5 text-sm text-white focus:border-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#a7a6a6]">
                  Date of Birth (Must be 7+ years)
                </label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#222222] bg-[#050505] px-3.5 py-2.5 text-sm text-white focus:border-white focus:outline-none"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-medium text-[#a7a6a6]">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1 w-full rounded-xl border border-[#222222] bg-[#050505] px-3.5 py-2.5 text-sm text-white focus:border-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#a7a6a6]">
              Password
            </label>
            <div className="relative mt-1">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 8 chars, 1 number, 1 special"
                className="w-full rounded-xl border border-[#222222] bg-[#050505] px-3.5 py-2.5 pr-10 text-sm text-white focus:border-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#a7a6a6]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {tab === 'signup' && password.length > 0 && (
              <p className="mt-1 text-[11px] text-[#a7a6a6]">
                Strength: <strong className="text-white">{pwStrength.label}</strong>
              </p>
            )}
          </div>

          {tab === 'signup' && (
            <>
              <div>
                <label className="block text-xs font-medium text-[#a7a6a6]">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#222222] bg-[#050505] px-3.5 py-2.5 text-sm text-white focus:border-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setRole('CLIENT')}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-center transition-all ${
                    role === 'CLIENT'
                      ? 'border-white bg-white/10 text-white'
                      : 'border-[#222222] bg-[#050505] text-[#a7a6a6]'
                  }`}
                >
                  <User className="h-5 w-5" />
                  <span className="text-xs font-bold">I am a Client</span>
                  <span className="text-[10px]">I want projects</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('PUBLISHER')}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-center transition-all ${
                    role === 'PUBLISHER'
                      ? 'border-white bg-white/10 text-white'
                      : 'border-[#222222] bg-[#050505] text-[#a7a6a6]'
                  }`}
                >
                  <Code2 className="h-5 w-5" />
                  <span className="text-xs font-bold">I am a Publisher</span>
                  <span className="text-[10px]">I built projects</span>
                </button>
              </div>
            </>
          )}

          {tab === 'login' && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-xs text-[#a7a6a6] hover:text-white"
              >
                Forgot Password?
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-white py-3 text-sm font-semibold text-[#050505] transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {submitting
              ? 'Please wait...'
              : tab === 'signup'
              ? 'Create Account'
              : 'Login'}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#222222]" />
          <span className="text-xs text-[#a7a6a6]">OR</span>
          <div className="h-px flex-1 bg-[#222222]" />
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-[#222222] bg-[#050505] py-2.5 text-xs font-semibold text-white hover:bg-[#1a1a1a]"
        >
          <span>Continue with Google ({role})</span>
        </button>
      </div>
    </div>
  );
}
