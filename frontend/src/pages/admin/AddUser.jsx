import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { errorMessage } from '../../api/axios';
import FormInput from '../../components/FormInput';
import { checkForm, checkName, checkEmail, checkAddress, checkPassword } from '../../utils/validation';

export default function AddUser() {
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', address: '', password: '', role: 'user' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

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
      await api.post('/admin/users', form);
      navigate('/admin/users');
    } catch (err) {
      setServerError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="narrow">
      <Link to="/admin/users" className="back-link">← Back to users</Link>
      <div className="page-header">
        <div>
          <h1>Add user</h1>
          <p className="muted">Create a normal user, a store owner or another admin.</p>
        </div>
      </div>

      <form className="card" onSubmit={handleSubmit} noValidate>
        {serverError && <div className="alert alert-error">{serverError}</div>}

        {/* autoComplete is off so the browser doesn't fill in the admin's own login */}
        <div className="form-row">
          <FormInput label="Full name" name="name" value={form.name} onChange={handleChange} error={errors.name} hint="20 to 60 characters" autoComplete="off" />
          <FormInput label="Email" name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} autoComplete="off" />
        </div>

        <FormInput label="Address" name="address" value={form.address} onChange={handleChange} error={errors.address} multiline hint="Up to 400 characters" autoComplete="off" />

        <div className="form-row">
          <FormInput label="Password" name="password" type="password" value={form.password} onChange={handleChange} error={errors.password} hint="8-16 characters, one uppercase letter and one special character" autoComplete="new-password" />

          <div className="form-field">
            <label htmlFor="role">Role</label>
            <select id="role" name="role" value={form.role} onChange={handleChange}>
              <option value="user">Normal User</option>
              <option value="owner">Store Owner</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>

        <button className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Add user'}
        </button>
      </form>
    </div>
  );
}
