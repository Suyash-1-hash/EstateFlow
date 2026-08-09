export default function PropertyCard({ property, actionLabel, onAction }) {
  const isRent = property.listingType === 'rent'
  return (
    <div className="card property-card">
      <div className={`property-card-stripe ${isRent ? 'stripe-rent' : 'stripe-sale'}`} />

      <div className="card-head">
        <span className={`badge badge-${property.listingType}`}>
          {isRent ? '⌂ Rent' : '◈ Sale'}
        </span>
        <span className={`badge badge-outline ${property.status}`}>{property.status}</span>
      </div>

      <h3>{property.address}</h3>
      <p className="location">
        <span>📍</span>
        {property.city}
      </p>

      <div className="property-grid">
        <div className="property-grid-item">
          <span className="p-label">Bedrooms</span>
          <span className="p-value">🛏 {property.bedrooms}</span>
        </div>
        <div className="property-grid-item">
          <span className="p-label">Size</span>
          <span className="p-value">{property.size} sq.ft</span>
        </div>
        <div className="property-grid-item">
          <span className="p-label">{isRent ? 'Monthly Rent' : 'Sale Price'}</span>
          <span className="p-value price-highlight">₹ {Number(property.price).toLocaleString('en-IN')}</span>
        </div>
        <div className="property-grid-item">
          <span className="p-label">Agent</span>
          <span className="p-value">
            {property.agentName}
            {property.agentRating ? <span style={{ color: 'var(--amber)', marginLeft: 4 }}>★{property.agentRating}</span> : ''}
          </span>
        </div>
      </div>

      {actionLabel && onAction && property.status === 'available' && (
        <button className="btn btn-primary full-width" onClick={() => onAction(property)}>
          {actionLabel}
        </button>
      )}
    </div>
  )
}
