export default function RequestCard({ request, onDecision }) {
  return (
    <div className="card request-card">
      <div className="card-head">
        <h3>{request.propertyAddress}</h3>
        <span className={`badge badge-outline ${request.status}`}>{request.status}</span>
      </div>
      <p className="muted" style={{ fontSize: '0.83rem', marginTop: 4, marginBottom: 0 }}>
        📍 {request.propertyCity}
      </p>

      <div className="request-details">
        <div className="req-row">
          <span className="req-key">Buyer</span>
          <span className="req-val">{request.buyerName}</span>
        </div>
        <div className="req-row">
          <span className="req-key">Email</span>
          <span className="req-val" style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>{request.buyerEmail}</span>
        </div>
        <div className="req-row">
          <span className="req-key">Type</span>
          <span className={`badge badge-${request.requestType}`}>{request.requestType}</span>
        </div>
        <div className="req-row">
          <span className="req-key">Date</span>
          <span className="req-val" style={{ fontSize: '0.83rem' }}>{request.requestDate}</span>
        </div>
      </div>

      {request.status === 'pending' && (
        <div className="row gap-sm" style={{ marginTop: 16 }}>
          <button
            className="btn btn-primary btn-sm"
            style={{ flex: 1 }}
            onClick={() => onDecision(request.requestId, 'approved')}
          >
            ✓ Approve
          </button>
          <button
            className="btn btn-danger btn-sm"
            style={{ flex: 1 }}
            onClick={() => onDecision(request.requestId, 'rejected')}
          >
            ✕ Reject
          </button>
        </div>
      )}
    </div>
  )
}
