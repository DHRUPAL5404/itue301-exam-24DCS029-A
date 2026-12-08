import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { bookParcel, fetchHubs } from '../services/api';

const BookParcelPage = () => {
  const { token, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedParcel, setBookedParcel] = useState(null);

  useEffect(() => {
    let active = true;

    const loadHubs = async () => {
      setHubsLoading(true);
      try {
        const res = await fetchHubs();
        if (!active) return;

        if (res.ok && Array.isArray(res.data?.hubs)) {
          setHubs(res.data.hubs);
          const firstOperational = res.data.hubs.find((hub) => hub.isOperational);
          if (firstOperational) {
            setOriginHubId(firstOperational._id);
          } else if (res.data.hubs.length > 0) {
            setOriginHubId(res.data.hubs[0]._id);
          }
        } else {
          setError('Unable to load dispatch hubs.');
        }
      } catch {
        if (active) setError('Unable to load dispatch hubs.');
      } finally {
        if (active) setHubsLoading(false);
      }
    };

    loadHubs();
    return () => {
      active = false;
    };
  }, []);

  // Derive estimated charge during render from existing state variables
  const parsedWeight = Number(weightKg);
  const hasValidWeight = weightKg !== '' && !Number.isNaN(parsedWeight) && parsedWeight > 0;
  const estimatedCharge = hasValidWeight
    ? Math.round((50 + 20 * parsedWeight) * (serviceType === 'express' ? 1.5 : 1))
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedParcel(null);
    setSubmitting(true);

    try {
      const res = await bookParcel(
        {
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        },
        token
      );

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      if (!res.ok) {
        setError(res.data?.message || 'Failed to book parcel.');
        return;
      }

      setBookedParcel(res.data.parcel);
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
    } catch {
      setError('Network error while booking your parcel.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1>Book a Parcel</h1>
          <p className="page-subtitle">
            Select an operational origin hub and package details to generate a tracking ID.
          </p>
        </div>
        <Link to="/my-parcels" className="btn btn-outline">
          View My Parcels
        </Link>
      </div>

      <div className="book-grid">
        <div className="card">
          <h2 className="card-title">Shipment Details</h2>

          {error && <div className="alert alert-error">{error}</div>}

          {bookedParcel && (
            <div className="alert alert-success booking-confirmation">
              <div>
                <strong>Parcel Booked Successfully!</strong>
                <p>
                  Tracking ID: <code className="tracking-code">{bookedParcel.trackingId}</code>
                </p>
                <p>
                  Destination: <strong>{bookedParcel.destinationCity}</strong> &bull; Charge:{' '}
                  <strong>₹{bookedParcel.charge}</strong>
                </p>
              </div>
              <Link to="/my-parcels" className="btn btn-primary btn-sm">
                Track Parcel
              </Link>
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-stack">
            <div className="form-group">
              <label htmlFor="originHubId">Origin Hub</label>
              {hubsLoading ? (
                <div className="input-loading">Loading hubs...</div>
              ) : (
                <select
                  id="originHubId"
                  value={originHubId}
                  onChange={(e) => setOriginHubId(e.target.value)}
                  required
                >
                  <option value="" disabled>
                    Select an origin hub
                  </option>
                  {hubs.map((hub) => (
                    <option key={hub._id} value={hub._id}>
                      {hub.name} ({hub.city} - {hub.pincode}){' '}
                      {!hub.isOperational ? '[Inactive]' : ''}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="destinationCity">Destination City</label>
              <input
                id="destinationCity"
                type="text"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                placeholder="e.g., Mumbai, Pune, Bengaluru"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="weightKg">Weight (kg)</label>
                <input
                  id="weightKg"
                  type="number"
                  step="0.1"
                  min="0.1"
                  max="30"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  placeholder="0.1 - 30 kg"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="serviceType">Service Type</label>
                <select
                  id="serviceType"
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                >
                  <option value="standard">Standard</option>
                  <option value="express">Express (1.5x)</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={submitting || hubsLoading}
            >
              {submitting ? 'Booking Parcel...' : 'Confirm & Book Parcel'}
            </button>
          </form>
        </div>

        <aside className="card summary-card">
          <h2 className="card-title">Fare Estimate</h2>
          <div className="fare-box">
            <span className="fare-label">Estimated charge:</span>
            <strong className="fare-amount">₹{estimatedCharge}</strong>
          </div>
          <ul className="fare-breakdown">
            <li>
              <span>Base Charge</span>
              <span>₹50</span>
            </li>
            <li>
              <span>Weight Rate (₹20 &times; {hasValidWeight ? parsedWeight : 0} kg)</span>
              <span>₹{hasValidWeight ? Math.round(20 * parsedWeight) : 0}</span>
            </li>
            <li>
              <span>Service Multiplier</span>
              <span>{serviceType === 'express' ? '1.5x (Express)' : '1.0x (Standard)'}</span>
            </li>
          </ul>
          <p className="fare-note">
            Final charge is verified and calculated on the server at booking time.
          </p>
        </aside>
      </div>
    </section>
  );
};

export default BookParcelPage;
