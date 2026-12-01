import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useApiData from '../../hooks/useApiData';
import SortableTable, { nextSort } from '../../components/SortableTable';
import FilterBar from '../../components/FilterBar';
import Avatar from '../../components/Avatar';
import Icon from '../../components/Icon';
import { formatRole } from '../../utils/format';

const EMPTY_FILTERS = { name: '', email: '', address: '', role: '' };

const COLUMNS = [
  {
    key: 'name',
    label: 'Name',
    sortable: true,
    render: (user) => (
      <span className="name-cell">
        <Avatar name={user.name} /> {user.name}
      </span>
    ),
  },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'address', label: 'Address', sortable: true },
  { key: 'role', label: 'Role', sortable: true, render: (user) => <span className={`badge badge-${user.role}`}>{formatRole(user.role)}</span> },
];

export default function UserList() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [sort, setSort] = useState({ sortBy: 'name', order: 'asc' });

  const { data, loading, error } = useApiData('/admin/users', { ...filters, ...sort });

  function handleFilter(e) {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Users</h1>
          <p className="muted">Everyone on the platform. Click a row to see details.</p>
        </div>
        <Link to="/admin/users/new" className="btn btn-primary btn-icon"><Icon name="plus" size={16} /> Add user</Link>
      </div>

      <FilterBar count={data ? data.length : null} label="user" filters={filters} onClear={() => setFilters(EMPTY_FILTERS)}>
        <input name="name" placeholder="Filter by name" value={filters.name} onChange={handleFilter} />
        <input name="email" placeholder="Filter by email" value={filters.email} onChange={handleFilter} />
        <input name="address" placeholder="Filter by address" value={filters.address} onChange={handleFilter} />
        <select name="role" value={filters.role} onChange={handleFilter}>
          <option value="">All roles</option>
          <option value="admin">Admin</option>
          <option value="user">Normal User</option>
          <option value="owner">Store Owner</option>
        </select>
      </FilterBar>

      {error && <div className="alert alert-error">{error}</div>}

      <SortableTable
        columns={COLUMNS}
        rows={data || []}
        sort={sort}
        onSort={(key) => setSort(nextSort(sort, key))}
        loading={loading && !data}
        emptyText="No users found"
        onRowClick={(user) => navigate(`/admin/users/${user.id}`)}
      />
    </div>
  );
}
