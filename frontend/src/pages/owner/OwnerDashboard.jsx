import { useState } from 'react';
import useApiData from '../../hooks/useApiData';
import SortableTable, { nextSort } from '../../components/SortableTable';
import StarRating from '../../components/StarRating';
import Avatar from '../../components/Avatar';
import Icon from '../../components/Icon';
import { formatDate, formatRating } from '../../utils/format';

const COLUMNS = [
  {
    key: 'name',
    label: 'Name',
    sortable: true,
    render: (row) => (
      <span className="name-cell">
        <Avatar name={row.name} /> {row.name}
      </span>
    ),
  },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'rating', label: 'Rating', sortable: true, render: (row) => <StarRating value={row.rating} /> },
  { key: 'date', label: 'Date', sortable: true, render: (row) => formatDate(row.date) },
];

export default function OwnerDashboard() {
  const [sort, setSort] = useState({ sortBy: 'date', order: 'desc' });
  const { data, loading, error } = useApiData('/owner/dashboard', sort);

  if (error) {
    return <div className="alert alert-error">{error}</div>;
  }

  if (loading && !data) {
    return <p className="muted">Loading...</p>;
  }

  if (!data.store) {
    return (
      <div className="card empty-state">
        <span className="empty-icon"><Icon name="store" size={28} /></span>
        <h2>No store yet</h2>
        <p className="muted">An admin hasn't linked a store to your account yet. Please check back later.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>{data.store.name}</h1>
          <p className="muted">{data.store.address}</p>
        </div>
      </div>

      <div className="stat-grid">
        <div className="card stat-card">
          <span className="stat-icon stat-icon-amber"><Icon name="star" size={22} /></span>
          <div>
            <span className="stat-label">Average rating</span>
            <span className="stat-value">{formatRating(data.averageRating)}</span>
            <StarRating value={data.averageRating} />
          </div>
        </div>
        <div className="card stat-card">
          <span className="stat-icon stat-icon-indigo"><Icon name="users" size={22} /></span>
          <div>
            <span className="stat-label">Total ratings</span>
            <span className="stat-value">{data.totalRatings}</span>
          </div>
        </div>
      </div>

      <h2 className="section-title">People who rated your store</h2>
      <SortableTable
        columns={COLUMNS}
        rows={data.ratings}
        sort={sort}
        onSort={(key) => setSort(nextSort(sort, key))}
        emptyText="Nobody has rated your store yet"
      />
    </div>
  );
}
