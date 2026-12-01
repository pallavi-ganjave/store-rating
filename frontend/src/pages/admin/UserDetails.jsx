import { Link, useParams } from 'react-router-dom';
import useApiData from '../../hooks/useApiData';
import StarRating from '../../components/StarRating';
import Avatar from '../../components/Avatar';
import { formatRating, formatRole } from '../../utils/format';

export default function UserDetails() {
  const { id } = useParams();
  const { data: user, loading, error } = useApiData(`/admin/users/${id}`);

  return (
    <div className="narrow">
      <Link to="/admin/users" className="back-link">← Back to users</Link>
      <h1>User details</h1>

      {error && <div className="alert alert-error">{error}</div>}
      {loading && !user && <p className="muted">Loading...</p>}

      {user && (
        <div className="card">
          <div className="profile-head">
            <Avatar name={user.name} size={56} />
            <div>
              <h2>{user.name}</h2>
              <p className="muted">{user.email}</p>
            </div>
          </div>

          <dl className="details">
            <dt>Name</dt>
            <dd>{user.name}</dd>

            <dt>Email</dt>
            <dd>{user.email}</dd>

            <dt>Address</dt>
            <dd>{user.address}</dd>

            <dt>Role</dt>
            <dd><span className={`badge badge-${user.role}`}>{formatRole(user.role)}</span></dd>

            {/* Store owners also show their store's rating */}
            {user.role === 'owner' && (
              <>
                <dt>Store</dt>
                <dd>{user.storeName || 'No store assigned yet'}</dd>

                <dt>Rating</dt>
                <dd>
                  <StarRating value={user.rating} /> {formatRating(user.rating)}
                </dd>
              </>
            )}
          </dl>
        </div>
      )}
    </div>
  );
}
