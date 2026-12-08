import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { AuthContext } from '../context/AuthContext';
import { cancelParcel, fetchMyParcels } from '../services/api';

const FILTER_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

const MyParcelsPage = () => {
  const { token, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  useEffect(() => {
    let active = true;

    const loadParcels = async () => {
      setLoading(true);
      setError('');

      try {
        const res = await fetchMyParcels(token);
        if (!active) return;

        if (res.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        if (!res.ok) {
          setError('Unable to load your parcels. Please try again.');
          return;
        }

        setParcels(res.data?.parcels || []);
      } catch {
        if (active) {
          setError('Unable to load your parcels. Please try again.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadParcels();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    setActionError('');
    setActionSuccess('');

    const targetParcel = parcels.find((p) => p.trackingId === trackingId);
    if (!targetParcel) return;

    try {
      const res = await cancelParcel(targetParcel._id, token);

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      if (!res.ok) {
        setActionError(res.data?.message || 'Unable to cancel parcel.');
        return;
      }

      const updatedParcel = res.data.parcel;
      setParcels((prev) =>
        prev.map((item) => (item._id === updatedParcel._id ? updatedParcel : item))
      );
      setActionSuccess(`Parcel ${updatedParcel.trackingId} has been cancelled.`);
    } catch {
      setActionError('Network error while cancelling parcel.');
    }
  };

  // Client-side filtering on the already-fetched array without extra API calls
  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1>My Parcels</h1>
          <p className="page-subtitle">
            Track your shipments, filter by delivery status, or cancel booked parcels.
          </p>
        </div>
        <div className="header-actions">
          <div className="filter-control">
            <label htmlFor="statusFilter">Filter Status</label>
            <select
              id="statusFilter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {FILTER_OPTIONS.map((statusOption) => (
                <option key={statusOption} value={statusOption}>
                  {statusOption}
                </option>
              ))}
            </select>
          </div>
          <Link to="/book" className="btn btn-primary">
            + Book New Parcel
          </Link>
        </div>
      </div>

      {actionError && <div className="alert alert-error">{actionError}</div>}
      {actionSuccess && <div className="alert alert-success">{actionSuccess}</div>}

      {loading && (
        <div className="state-box">
          <div className="spinner" aria-hidden="true" />
          <p>Loading your parcels...</p>
        </div>
      )}

      {!loading && error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {!loading && !error && filteredParcels.length === 0 && (
        <div className="state-box">
          <p>
            {parcels.length === 0
              ? 'You have not booked any parcels yet.'
              : `No parcels found with status "${statusFilter}".`}
          </p>
          {parcels.length === 0 && (
            <Link to="/book" className="btn btn-primary">
              Book Your First Parcel
            </Link>
          )}
        </div>
      )}

      {!loading && !error && filteredParcels.length > 0 && (
        <div className="parcels-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default MyParcelsPage;
