import { Eye, EyeOff, LoaderCircle, AlertCircle, Check, X as XIcon } from 'lucide-react';
import { useState, useMemo } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import AuthShell from './AuthShell.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STUDENT_ID_REGEX = /^[A-Za-z0-9-]+$/;

function getPasswordStrength(password) {
  return {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /\d/.test(password),
  };
}

function validate(form) {
  const errors = {};
  if (!form.fullName.trim()) errors.fullName = 'Full name is required.';
  else if (form.fullName.trim().length < 2) errors.fullName = 'Name must be at least 2 characters.';

  if (!form.email.trim()) errors.email = 'Email is required.';
  else if (!EMAIL_REGEX.test(form.email.trim())) errors.email = 'Enter a valid email address.';

  if (!form.studentId.trim()) errors.studentId = 'Student ID is required.';
  else if (!STUDENT_ID_REGEX.test(form.studentId.trim()))
    errors.studentId = 'Only letters, numbers, and hyphens are allowed.';

  if (!form.password) errors.password = 'Password is required.';
  else {
    const strength = getPasswordStrength(form.password);
    if (!strength.length || !strength.uppercase || !strength.lowercase || !strength.number) {
      errors.password = 'Password does not meet all requirements.';
    }
  }

  if (!form.confirmPassword) errors.confirmPassword = 'Please confirm your password.';
  else if (form.password && form.confirmPassword !== form.password)
    errors.confirmPassword = 'Passwords do not match.';

  return errors;
}

function PasswordRequirement({ met, label }) {
  return (
    <li className={`flex items-center gap-1.5 text-[11px] font-medium ${met ? 'text-emerald-600 dark:text-emerald-400' : 'text-[#52796f]'}`}>
      {met ? <Check size={12} className="stroke-[2.5]" /> : <XIcon size={12} />}
      {label}
    </li>
  );
}

export default function RegisterPage() {
  const { signUp, user, loading } = useAuth();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    studentId: '',
    password: '',
    confirmPassword: '',
  });
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [touched, setTouched] = useState({});
  const navigate = useNavigate();

  if (user) return <Navigate to="/student" replace />;

  const passwordStrength = useMemo(() => getPasswordStrength(form.password), [form.password]);

  function setField(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    if (serverError) setServerError('');
  }

  function handleBlur(event) {
    const { name } = event.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const fieldErrors = validate(form);
    if (fieldErrors[name]) setErrors((prev) => ({ ...prev, [name]: fieldErrors[name] }));
  }

  async function submit(event) {
    event.preventDefault();
    if (!agreeTerms) {
      return toast.error('Please agree to the Terms & Privacy to proceed.');
    }
    const fieldErrors = validate(form);
    if (Object.keys(fieldErrors).length) {
      setErrors(fieldErrors);
      setTouched({
        fullName: true,
        email: true,
        studentId: true,
        password: true,
        confirmPassword: true,
      });
      return;
    }
    setErrors({});
    setServerError('');
    setSubmitting(true);
    try {
      await signUp({
        fullName: form.fullName,
        email: form.email,
        studentId: form.studentId,
        password: form.password,
      });
      toast.success('Your student account is ready.');
      navigate('/student', { replace: true });
    } catch (error) {
      const status = error.response?.status;
      const message = error.response?.data?.error?.message;
      if (status === 409) {
        setServerError('An account with that email or student ID already exists.');
      } else if (message) {
        setServerError(message);
      } else if (!error.response) {
        setServerError('Unable to connect. Check your internet connection and try again.');
      } else {
        setServerError('Unable to create your account. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  const isDisabled = loading || submitting;

  return (
    <AuthShell
      title="Create Your Account"
      description="Get started in minutes and unlock powerful tools to manage your coursework efficiency"
    >
      <form className="space-y-4" onSubmit={submit} noValidate>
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

        {/* Full Name */}
        <div>
          <label htmlFor="register-fullName" className="block text-xs font-bold uppercase tracking-wider text-[#52796f] dark:text-[#83a598] mb-1.5">
            Full Name
          </label>
          <input
            id="register-fullName"
            className={`field ${errors.fullName ? 'border-danger focus:border-danger' : ''}`}
            name="fullName"
            autoComplete="name"
            placeholder="Write your name"
            required
            value={form.fullName}
            onChange={setField}
            onBlur={handleBlur}
            disabled={isDisabled}
          />
          {errors.fullName && (
            <p className="mt-1 text-xs text-rose-600" role="alert">
              {errors.fullName}
            </p>
          )}
        </div>

        {/* Email & Student ID Grid (Stravix Image 5) */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="register-email" className="block text-xs font-bold uppercase tracking-wider text-[#52796f] dark:text-[#83a598] mb-1.5">
              Email Address
            </label>
            <input
              id="register-email"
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

          <div>
            <label htmlFor="register-studentId" className="block text-xs font-bold uppercase tracking-wider text-[#52796f] dark:text-[#83a598] mb-1.5">
              Student ID
            </label>
            <input
              id="register-studentId"
              className={`field ${errors.studentId ? 'border-danger focus:border-danger' : ''}`}
              name="studentId"
              placeholder="Write your student ID"
              required
              value={form.studentId}
              onChange={setField}
              onBlur={handleBlur}
              disabled={isDisabled}
            />
            {errors.studentId && (
              <p className="mt-1 text-xs text-rose-600" role="alert">
                {errors.studentId}
              </p>
            )}
          </div>
        </div>

        {/* Password & Confirm Password Grid (Stravix Image 5) */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="register-password" className="block text-xs font-bold uppercase tracking-wider text-[#52796f] dark:text-[#83a598] mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="register-password"
                className={`field pr-11 ${errors.password ? 'border-danger focus:border-danger' : ''}`}
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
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
                className="absolute right-0 top-0 flex h-[44px] w-11 items-center justify-center text-[#52796f] hover:text-[#0f2922]"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="register-confirmPassword" className="block text-xs font-bold uppercase tracking-wider text-[#52796f] dark:text-[#83a598] mb-1.5">
              Confirm Password
            </label>
            <div className="relative">
              <input
                id="register-confirmPassword"
                className={`field pr-11 ${errors.confirmPassword ? 'border-danger focus:border-danger' : ''}`}
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Rewrite your password"
                required
                value={form.confirmPassword}
                onChange={setField}
                onBlur={handleBlur}
                disabled={isDisabled}
              />
              <button
                type="button"
                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                className="absolute right-0 top-0 flex h-[44px] w-11 items-center justify-center text-[#52796f] hover:text-[#0f2922]"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                tabIndex={-1}
              >
                {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>
        </div>

        {/* Password error & requirements */}
        {(errors.password || errors.confirmPassword) && (
          <p className="text-xs text-rose-600" role="alert">
            {errors.password || errors.confirmPassword}
          </p>
        )}

        {form.password && (
          <ul className="grid grid-cols-2 gap-1.5 p-3 rounded-2xl bg-[#f4f7f5] dark:bg-[#152722]">
            <PasswordRequirement met={passwordStrength.length} label="8+ characters" />
            <PasswordRequirement met={passwordStrength.uppercase} label="Uppercase letter" />
            <PasswordRequirement met={passwordStrength.lowercase} label="Lowercase letter" />
            <PasswordRequirement met={passwordStrength.number} label="At least one number" />
          </ul>
        )}

        {/* Agree to Terms & Privacy (Stravix Image 5) */}
        <div className="pt-1">
          <label className="flex items-center gap-2.5 cursor-pointer select-none text-xs text-[#52796f] dark:text-[#83a598]">
            <input
              type="checkbox"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              className="rounded border-[#e4ebe7] text-[#164e3f] focus:ring-emerald-700/20"
            />
            <span>Agree to Terms & Privacy</span>
          </label>
        </div>

        {/* Submit Button (Deep Forest Green pill - Stravix Image 5) */}
        <div className="pt-2">
          <button
            className="w-full h-12 rounded-2xl bg-[#164e3f] hover:bg-[#0f3e36] text-white font-bold text-sm shadow-md transition active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
            type="submit"
            disabled={isDisabled}
          >
            {isDisabled ? (
              <>
                <LoaderCircle className="animate-spin" size={18} />
                Creating Account...
              </>
            ) : (
              'Sign Up'
            )}
          </button>
        </div>

        {/* Footer login link */}
        <p className="text-center text-xs text-[#52796f] dark:text-[#83a598] pt-2">
          Already have an account?{' '}
          <Link className="font-bold text-[#164e3f] dark:text-emerald-400 hover:underline" to="/login">
            Sign In
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
