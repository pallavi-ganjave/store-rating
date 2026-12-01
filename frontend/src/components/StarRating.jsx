// Shows 5 stars. If "onRate" is given, the stars can be clicked to rate.
export default function StarRating({ value, onRate, disabled }) {
  const stars = [1, 2, 3, 4, 5];

  if (!onRate) {
    return (
      <span className="stars" title={value ? `${value} out of 5` : 'Not rated yet'}>
        {stars.map((star) => (
          <span key={star} className={star <= Math.round(value || 0) ? 'star filled' : 'star'}>
            ★
          </span>
        ))}
      </span>
    );
  }

  return (
    <span className="stars">
      {stars.map((star) => (
        <button
          key={star}
          type="button"
          className={star <= (value || 0) ? 'star filled' : 'star'}
          onClick={() => onRate(star)}
          disabled={disabled}
          title={`Rate ${star}`}
        >
          ★
        </button>
      ))}
    </span>
  );
}
