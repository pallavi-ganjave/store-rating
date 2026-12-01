import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import api, { errorMessage } from '../api/axios';
import { useAuth, homePathFor } from '../context/AuthContext';
import FormInput from '../components/FormInput';
import AuthLayout from '../components/AuthLayout';
import { checkForm, checkName, checkEmail, checkAddress, checkPassword } from '../utils/validation';

export default function Signup() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', address: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  if (user) {
    return <Navigate to={homePathFor(user.role)} replace />;
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const formErrors = checkForm(form, {
      name: checkName,
      email: checkEmail,
      address: checkAddress,
      password: checkPassword,
    });
    setErrors(formErrors);
    if (Object.keys(formErrors).length > 0) return;

    setSaving(true);
    setServerError('');
    try {
      const { data } = await api.post('/auth/signup', form);
      login(data.token, data.user);
      navigate('/stores');
    } catch (err) {
      setServerError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <AuthLayout title="Create an account" subtitle="Sign up to rate the stores you visit.">
      <form onSubmit={handleSubmit} noValidate>
        {serverError && <div className="alert alert-error">{serverError}</div>}

        <FormInput label="Full name" name="name" value={form.name} onChange={handleChange} error={errors.name} hint="20 to 60 characters" />
        <FormInput label="Email" name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} />
        <FormInput label="Address" name="address" value={form.address} onChange={handleChange} error={errors.address} multiline hint="Up to 400 characters" />
        <FormInput label="Password" name="password" type="password" value={form.password} onChange={handleChange} error={errors.password} hint="8-16 characters, one uppercase letter and one special character" />

        <button className="btn btn-primary btn-block" disabled={saving}>
          {saving ? 'Creating account...' : 'Sign up'}
        </button>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
