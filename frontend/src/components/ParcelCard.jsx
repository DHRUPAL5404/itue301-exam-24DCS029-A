const STATUS_COLORS = {
  booked: { bg: '#dbeafe', text: '#1d4ed8', border: '#93c5fd' },
  'in-transit': { bg: '#ffedd5', text: '#c2410c', border: '#fdba74' },
  'out-for-delivery': { bg: '#ede9fe', text: '#6d28d9', border: '#c4b5fd' },
  delivered: { bg: '#dcfce7', text: '#15803d', border: '#86efac' },
  cancelled: { bg: '#f1f5f9', text: '#475569', border: '#cbd5e1' },
};

const ParcelCard = ({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) => {
  const badgeStyle = STATUS_COLORS[status] || {
    bg: '#f1f5f9',
    text: '#334155',
    border: '#cbd5e1',
  };

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <div>
          <span className="parcel-label">Tracking ID</span>
          <h3 className="parcel-tracking">{trackingId}</h3>
        </div>
        <div className="parcel-badges">
          {serviceType === 'express' && <span className="badge badge-express">EXPRESS</span>}
          <span
            className="badge badge-status"
            style={{
              backgroundColor: badgeStyle.bg,
              color: badgeStyle.text,
              borderColor: badgeStyle.border,
            }}
          >
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-card-body">
        <div className="parcel-metric">
          <span className="metric-label">Destination</span>
          <span className="metric-value">{destinationCity}</span>
        </div>
        <div className="parcel-metric">
          <span className="metric-label">Weight</span>
          <span className="metric-value">{weightKg} kg</span>
        </div>
        <div className="parcel-metric">
          <span className="metric-label">Service</span>
          <span className="metric-value capitalize">{serviceType}</span>
        </div>
        <div className="parcel-metric">
          <span className="metric-label">Charge</span>
          <span className="metric-value charge-value">₹{charge}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="parcel-card-footer">
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onCancel(trackingId)}
          >
            Cancel Parcel
          </button>
        </div>
      )}
    </article>
  );
};

export default ParcelCard;
