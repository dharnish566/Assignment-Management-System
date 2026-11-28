import { Eye, EyeOff, LoaderCircle, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import AuthShell from './AuthShell.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(form) {
  const errors = {};
  if (!form.email.trim()) errors.email = 'Email is required.';
  else if (!EMAIL_REGEX.test(form.email.trim())) errors.email = 'Enter a valid email address.';
  if (!form.password) errors.password = 'Password is required.';
  return errors;
}

export default function LoginPage() {
  const { signIn, user, loading } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  if (user) return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/student'} replace />;

  function setField(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    if (serverError) setServerError('');
  }

  function handleBlur(event) {
    const { name } = event.target;
    const fieldErrors = validate(form);
    if (fieldErrors[name]) setErrors((prev) => ({ ...prev, [name]: fieldErrors[name] }));
  }

  async function submit(event) {
    event.preventDefault();
    const fieldErrors = validate(form);
    if (Object.keys(fieldErrors).length) {
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setServerError('');
    setSubmitting(true);
    try {
      const signedInUser = await signIn(form);
      toast.success('Welcome back.');
      navigate(
        location.state?.from ?? (signedInUser.role === 'ADMIN' ? '/admin' : '/student'),
        { replace: true }
      );
    } catch (error) {
      const status = error.response?.status;
      const message = error.response?.data?.error?.message;
      if (status === 429) {
        setServerError('Too many sign-in attempts. Please try again later.');
      } else if (status === 401) {
        setServerError('Invalid email or password.');
      } else if (message) {
        setServerError(message);
      } else if (!error.response) {
        setServerError('Unable to connect. Check your internet connection and try again.');
      } else {
        setServerError('Unable to sign in. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  const isDisabled = loading || submitting;

  return (
    <AuthShell
      title="Welcome Back"
      description="Log in to access your dashboard and continue managing your coursework seamlessly"
    >
      <form className="space-y-4.5" onSubmit={submit} noValidate>
        {/* Server error banner */}
        {serverError && (
          <div
            className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs text-rose-700"
            role="alert"
          >
            <AlertCircle className="shrink-0 mt-0.5" size={16} />
            <p>{serverError}</p>
          </div>
        )}

        {/* Email Address */}
        <div>
          <label htmlFor="login-email" className="block text-xs font-bold uppercase tracking-wider text-[#52796f] dark:text-[#83a598] mb-1.5">
            Email Address
          </label>
          <input
            id="login-email"
            className={`field ${errors.email ? 'border-danger focus:border-danger' : ''}`}
            name="email"
            type="email"
            autoComplete="email"
            placeholder="Write your email"
            required
            value={form.email}
            onChange={setField}
            onBlur={handleBlur}
            disabled={isDisabled}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-rose-600" role="alert">
              {errors.email}
            </p>
          )}
        </div>

        {/* Password */}
        <div>
          <label htmlFor="login-password" className="block text-xs font-bold uppercase tracking-wider text-[#52796f] dark:text-[#83a598] mb-1.5">
            Password
          </label>
          <div className="relative">
            <input
              id="login-password"
              className={`field pr-11 ${errors.password ? 'border-danger focus:border-danger' : ''}`}
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Write your password"
              required
              value={form.password}
              onChange={setField}
              onBlur={handleBlur}
              disabled={isDisabled}
            />
            <button
              type="button"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-0 top-0 flex h-[44px] w-11 items-center justify-center text-[#52796f] hover:text-[#0f2922] transition"
              onClick={() => setShowPassword(!showPassword)}
              tabIndex={-1}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1 text-xs text-rose-600" role="alert">
              {errors.password}
            </p>
          )}
        </div>

        {/* Remember Me & Forgot Password (Stravix Image 3) */}
        <div className="flex items-center justify-between pt-1 text-xs">
          <label className="flex items-center gap-2 cursor-pointer select-none text-[#52796f] dark:text-[#83a598]">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded border-[#e4ebe7] text-[#164e3f] focus:ring-emerald-700/20"
            />
            <span>Remember Me</span>
          </label>
          <button
            type="button"
            onClick={() => toast.info('Password reset is managed by your university administrator.')}
            className="font-bold text-[#164e3f] dark:text-emerald-400 hover:underline"
          >
            Forgot Password?
          </button>
        </div>

        {/* Submit Button (Deep Forest Green pill - Stravix Image 3) */}
        <div className="pt-2">
          <button
            className="w-full h-12 rounded-2xl bg-[#164e3f] hover:bg-[#0f3e36] text-white font-bold text-sm shadow-md transition active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
            type="submit"
            disabled={isDisabled}
          >
            {isDisabled ? (
              <>
                <LoaderCircle className="animate-spin" size={18} />
                Logging In...
              </>
            ) : (
              'Log In'
            )}
          </button>
        </div>

        {/* Divider (Stravix Image 3) */}
        <div className="relative my-4 flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#e4ebe7] dark:border-[#1a332c]" />
          </div>
          <span className="relative bg-white dark:bg-[#12211d] px-3 text-[11px] font-semibold text-[#52796f] dark:text-[#83a598]">
            Or sign in with
          </span>
        </div>

        {/* Social Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => toast.info('Google Single Sign-On is available for university accounts.')}
            className="flex h-10 items-center justify-center gap-2 rounded-xl border border-[#e4ebe7] dark:border-[#223d35] bg-white dark:bg-[#152722] text-xs font-bold text-[#0f2922] dark:text-white hover:bg-slate-50 transition shadow-sm"
          >
            <span className="text-sm font-black text-rose-500">G</span>
            Google
          </button>
          <button
            type="button"
            onClick={() => toast.info('University SSO will redirect to your campus identity provider.')}
            className="flex h-10 items-center justify-center gap-2 rounded-xl border border-[#e4ebe7] dark:border-[#223d35] bg-white dark:bg-[#152722] text-xs font-bold text-[#0f2922] dark:text-white hover:bg-slate-50 transition shadow-sm"
          >
            <span className="text-xs font-bold text-blue-600">🏛️</span>
            Campus SSO
          </button>
        </div>

        {/* Register link */}
        <p className="text-center text-xs text-[#52796f] dark:text-[#83a598] pt-2">
          Don't have an account?{' '}
          <Link className="font-bold text-[#164e3f] dark:text-emerald-400 hover:underline" to="/register">
            Sign Up
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
