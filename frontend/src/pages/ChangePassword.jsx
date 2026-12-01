import { useState } from 'react';
import api, { errorMessage } from '../api/axios';
import FormInput from '../components/FormInput';
import { checkPassword } from '../utils/validation';

const EMPTY_FORM = { currentPassword: '', newPassword: '', confirmPassword: '' };

export default function ChangePassword() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const formErrors = {};
    if (!form.currentPassword) formErrors.currentPassword = 'Please enter your current password';
    const passwordProblem = checkPassword(form.newPassword);
    if (passwordProblem) formErrors.newPassword = passwordProblem;
    if (form.newPassword !== form.confirmPassword) formErrors.confirmPassword = 'Passwords do not match';

    setErrors(formErrors);
    if (Object.keys(formErrors).length > 0) return;

    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      await api.put('/auth/password', {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setForm(EMPTY_FORM);
      setMessage({ type: 'success', text: 'Your password has been updated' });
    } catch (err) {
      setMessage({ type: 'error', text: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="narrow">
      <div className="page-header">
        <div>
          <h1>Change password</h1>
          <p className="muted">Enter your current password, then pick a new one.</p>
        </div>
      </div>

      <form className="card" onSubmit={handleSubmit} noValidate>
        {message.text && <div className={`alert alert-${message.type}`}>{message.text}</div>}

        <FormInput label="Current password" name="currentPassword" type="password" value={form.currentPassword} onChange={handleChange} error={errors.currentPassword} />
        <FormInput label="New password" name="newPassword" type="password" value={form.newPassword} onChange={handleChange} error={errors.newPassword} hint="8-16 characters, one uppercase letter and one special character" />
        <FormInput label="Confirm new password" name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} error={errors.confirmPassword} />

        <button className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Update password'}
        </button>
      </form>
    </div>
  );
}
