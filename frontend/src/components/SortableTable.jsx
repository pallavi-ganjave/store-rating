import Icon from './Icon';

// One table used on every list page.
//
// columns: [{ key: 'name', label: 'Name', sortable: true, render: (row) => ... }]
// sort:    { sortBy: 'name', order: 'asc' }
// onSort:  called with the column key when a header is clicked
export default function SortableTable({ columns, rows, sort, onSort, loading, emptyText, onRowClick }) {
  function arrowFor(key) {
    if (sort.sortBy !== key) return '↕';
    return sort.order === 'asc' ? '▲' : '▼';
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((col) =>
              col.sortable ? (
                <th key={col.key} className="sortable" onClick={() => onSort(col.key)}>
                  {col.label} <span className="arrow">{arrowFor(col.key)}</span>
                </th>
              ) : (
                <th key={col.key}>{col.label}</th>
              )
            )}
          </tr>
        </thead>

        <tbody>
          {loading && (
            <tr>
              <td colSpan={columns.length} className="empty">Loading...</td>
            </tr>
          )}

          {!loading && rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="empty">
                <span className="empty-icon"><Icon name="inbox" size={26} /></span>
                <div>{emptyText || 'Nothing to show'}</div>
              </td>
            </tr>
          )}

          {!loading &&
            rows.map((row) => (
              <tr
                key={row.id}
                className={onRowClick ? 'clickable' : ''}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
              >
                {columns.map((col) => (
                  <td key={col.key}>{col.render ? col.render(row) : row[col.key]}</td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}

// Clicking the same column flips the order, clicking a new column starts with A to Z
export function nextSort(current, key) {
  if (current.sortBy === key) {
    return { sortBy: key, order: current.order === 'asc' ? 'desc' : 'asc' };
  }
  return { sortBy: key, order: 'asc' };
}
