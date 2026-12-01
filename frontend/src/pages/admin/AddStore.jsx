import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { errorMessage } from '../../api/axios';
import useApiData from '../../hooks/useApiData';
import FormInput from '../../components/FormInput';
import { checkForm, checkName, checkEmail, checkAddress } from '../../utils/validation';

export default function AddStore() {
  const navigate = useNavigate();

  // Store owners who don't have a store yet, for the dropdown
  const { data: owners } = useApiData('/admin/owners/available');

  const [form, setForm] = useState({ name: '', email: '', address: '', ownerId: '' });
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
    });
    setErrors(formErrors);
    if (Object.keys(formErrors).length > 0) return;

    setSaving(true);
    setServerError('');
    try {
      await api.post('/admin/stores', { ...form, ownerId: form.ownerId || null });
      navigate('/admin/stores');
    } catch (err) {
      setServerError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="narrow">
      <Link to="/admin/stores" className="back-link">← Back to stores</Link>
      <div className="page-header">
        <div>
          <h1>Add store</h1>
          <p className="muted">Register a new store and link it to its owner.</p>
        </div>
      </div>

      <form className="card" onSubmit={handleSubmit} noValidate>
        {serverError && <div className="alert alert-error">{serverError}</div>}

        <div className="form-row">
          <FormInput label="Store name" name="name" value={form.name} onChange={handleChange} error={errors.name} hint="20 to 60 characters" autoComplete="off" />
          <FormInput label="Store email" name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} autoComplete="off" />
        </div>
        <FormInput label="Address" name="address" value={form.address} onChange={handleChange} error={errors.address} multiline hint="Up to 400 characters" autoComplete="off" />

        <div className="form-field">
          <label htmlFor="ownerId">Store owner</label>
          <select id="ownerId" name="ownerId" value={form.ownerId} onChange={handleChange}>
            <option value="">No owner for now</option>
            {(owners || []).map((owner) => (
              <option key={owner.id} value={owner.id}>
                {owner.name} ({owner.email})
              </option>
            ))}
          </select>
          <small className="hint">
            Only store owners without a store are listed. <Link to="/admin/users/new">Add a store owner</Link>
          </small>
        </div>

        <button className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Add store'}
        </button>
      </form>
    </div>
  );
}
