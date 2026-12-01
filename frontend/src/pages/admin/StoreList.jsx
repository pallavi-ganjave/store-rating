import { useState } from 'react';
import { Link } from 'react-router-dom';
import useApiData from '../../hooks/useApiData';
import SortableTable, { nextSort } from '../../components/SortableTable';
import FilterBar from '../../components/FilterBar';
import StarRating from '../../components/StarRating';
import Icon from '../../components/Icon';
import { formatRating } from '../../utils/format';

const EMPTY_FILTERS = { name: '', email: '', address: '' };

const COLUMNS = [
  { key: 'name', label: 'Name', sortable: true, render: (store) => <strong>{store.name}</strong> },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'address', label: 'Address', sortable: true },
  { key: 'owner', label: 'Owner', render: (store) => store.owner?.name || <span className="muted">No owner</span> },
  {
    key: 'rating',
    label: 'Rating',
    sortable: true,
    render: (store) => (
      <span className="rating-cell">
        <StarRating value={store.rating} /> {formatRating(store.rating)}
      </span>
    ),
  },
];

export default function StoreList() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [sort, setSort] = useState({ sortBy: 'name', order: 'asc' });

  const { data, loading, error } = useApiData('/admin/stores', { ...filters, ...sort });

  function handleFilter(e) {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Stores</h1>
          <p className="muted">Every store on the platform with its average rating.</p>
        </div>
        <Link to="/admin/stores/new" className="btn btn-primary btn-icon"><Icon name="plus" size={16} /> Add store</Link>
      </div>

      <FilterBar count={data ? data.length : null} label="store" filters={filters} onClear={() => setFilters(EMPTY_FILTERS)}>
        <input name="name" placeholder="Filter by name" value={filters.name} onChange={handleFilter} />
        <input name="email" placeholder="Filter by email" value={filters.email} onChange={handleFilter} />
        <input name="address" placeholder="Filter by address" value={filters.address} onChange={handleFilter} />
      </FilterBar>

      {error && <div className="alert alert-error">{error}</div>}

      <SortableTable
        columns={COLUMNS}
        rows={data || []}
        sort={sort}
        onSort={(key) => setSort(nextSort(sort, key))}
        loading={loading && !data}
        emptyText="No stores found"
      />
    </div>
  );
}
