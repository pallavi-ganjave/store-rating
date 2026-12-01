import { Link } from 'react-router-dom';
import useApiData from '../../hooks/useApiData';
import Icon from '../../components/Icon';

export default function AdminDashboard() {
  const { data, loading, error } = useApiData('/admin/dashboard');

  const cards = [
    { label: 'Total users', value: data?.totalUsers, icon: 'users', color: 'indigo', link: '/admin/users' },
    { label: 'Total stores', value: data?.totalStores, icon: 'store', color: 'green', link: '/admin/stores' },
    { label: 'Total ratings', value: data?.totalRatings, icon: 'star', color: 'amber' },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="muted">A quick look at everything on the platform.</p>
        </div>
        <div className="actions">
          <Link to="/admin/users/new" className="btn btn-primary btn-icon"><Icon name="plus" size={16} /> Add user</Link>
          <Link to="/admin/stores/new" className="btn btn-primary btn-icon"><Icon name="plus" size={16} /> Add store</Link>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="stat-grid">
        {cards.map((card) => {
          const content = (
            <>
              <span className={`stat-icon stat-icon-${card.color}`}><Icon name={card.icon} size={22} /></span>
              <div>
                <span className="stat-label">{card.label}</span>
                <span className="stat-value">{loading ? '…' : card.value ?? 0}</span>
              </div>
            </>
          );

          return card.link ? (
            <Link key={card.label} to={card.link} className="card stat-card">{content}</Link>
          ) : (
            <div key={card.label} className="card stat-card">{content}</div>
          );
        })}
      </div>
    </div>
  );
}
