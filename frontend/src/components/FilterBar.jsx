// The box above each list that holds the filter inputs,
// shows how many results there are, and lets you clear the filters.
export default function FilterBar({ children, count, label, filters, onClear }) {
  const hasFilters = Object.values(filters).some((value) => value !== '');

  return (
    <div className="filter-bar">
      <div className="filters">{children}</div>

      <div className="filter-footer">
        <span className="muted">
          {count === null ? 'Loading...' : `${count} ${label}${count === 1 ? '' : 's'}`}
        </span>
        {hasFilters && (
          <button type="button" className="btn-link" onClick={onClear}>
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
