import { useState } from 'react';
import api, { errorMessage } from '../../api/axios';
import useApiData from '../../hooks/useApiData';
import SortableTable, { nextSort } from '../../components/SortableTable';
import StarRating from '../../components/StarRating';
import FilterBar from '../../components/FilterBar';
import { formatRating } from '../../utils/format';

const EMPTY_SEARCH = { name: '', address: '' };

export default function StoreBrowse() {
  const [search, setSearch] = useState(EMPTY_SEARCH);
  const [sort, setSort] = useState({ sortBy: 'name', order: 'asc' });
  const [savingId, setSavingId] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });

  const { data, loading, error, reload } = useApiData('/stores', { ...search, ...sort });

  function handleSearch(e) {
    setSearch({ ...search, [e.target.name]: e.target.value });
  }

  // Works for both a new rating and changing an old one
  async function rateStore(store, rating) {
    setSavingId(store.id);
    setMessage({ type: '', text: '' });
    try {
      await api.put(`/stores/${store.id}/rating`, { rating });
      const action = store.myRating ? 'updated' : 'submitted';
      setMessage({ type: 'success', text: `Your rating for "${store.name}" was ${action}` });
      reload();
    } catch (err) {
      setMessage({ type: 'error', text: errorMessage(err) });
    } finally {
      setSavingId(null);
    }
  }

  const columns = [
    { key: 'name', label: 'Store name', sortable: true, render: (store) => <strong>{store.name}</strong> },
    { key: 'address', label: 'Address', sortable: true },
    {
      key: 'rating',
      label: 'Overall rating',
      sortable: true,
      render: (store) => (
        <span className="rating-cell">
          <StarRating value={store.rating} /> {formatRating(store.rating)}
        </span>
      ),
    },
    {
      key: 'myRating',
      label: 'Your rating',
      sortable: true,
      render: (store) => (store.myRating ? `${store.myRating} / 5` : 'Not rated'),
    },
    {
      key: 'action',
      label: 'Rate this store',
      render: (store) => (
        <div className="rate-cell">
          <StarRating
            value={store.myRating}
            onRate={(rating) => rateStore(store, rating)}
            disabled={savingId === store.id}
          />
          <small className="muted">{store.myRating ? 'Click a star to change' : 'Click a star to rate'}</small>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Stores</h1>
          <p className="muted">Find a store and click the stars to rate it.</p>
        </div>
      </div>

      <FilterBar count={data ? data.length : null} label="store" filters={search} onClear={() => setSearch(EMPTY_SEARCH)}>
        <input name="name" placeholder="Search by store name" value={search.name} onChange={handleSearch} />
        <input name="address" placeholder="Search by address" value={search.address} onChange={handleSearch} />
      </FilterBar>

      {message.text && <div className={`alert alert-${message.type}`}>{message.text}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <SortableTable
        columns={columns}
        rows={data || []}
        sort={sort}
        onSort={(key) => setSort(nextSort(sort, key))}
        loading={loading && !data}
        emptyText="No stores found"
      />
    </div>
  );
}
