import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import {
  fetchAllParcels,
  fetchHubs,
  toggleHubStatus,
  updateParcelStatus,
} from '../services/api';

const NEXT_STATUS_MAP = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
};

const AgentPanel = () => {
  const { token, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [cacheState, setCacheState] = useState('');
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const [hubsRes, parcelsRes] = await Promise.all([
        fetchHubs(),
        fetchAllParcels(token),
      ]);

      if (parcelsRes.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      if (hubsRes.ok) {
        setHubs(hubsRes.data?.hubs || []);
        setCacheState(hubsRes.cacheHeader || 'N/A');
      }

      if (parcelsRes.ok) {
        setParcels(parcelsRes.data?.parcels || []);
      } else {
        setError(parcelsRes.data?.message || 'Unable to load parcels.');
      }
    } catch {
      setError('Failed to connect to SwiftParcel API.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [token]);

  const handleToggleHub = async (hubId) => {
    setError('');
    setNotice('');
    try {
      const res = await toggleHubStatus(hubId, token);
      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      if (!res.ok) {
        setError(res.data?.message || 'Failed to update hub status.');
        return;
      }

      const updatedHub = res.data.hub;
      setHubs((prev) => prev.map((h) => (h._id === updatedHub._id ? updatedHub : h)));
      setNotice(
        `Hub "${updatedHub.name}" marked as ${
          updatedHub.isOperational ? 'Operational' : 'Inactive'
        }. Hub cache invalidated.`
      );
    } catch {
      setError('Network error while updating hub.');
    }
  };

  const handleAdvanceStatus = async (parcel) => {
    const nextStatus = NEXT_STATUS_MAP[parcel.status];
    if (!nextStatus) return;

    setError('');
    setNotice('');
    try {
      const res = await updateParcelStatus(parcel._id, nextStatus, token);
      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      if (!res.ok) {
        setError(res.data?.message || 'Unable to update parcel status.');
        return;
      }

      const updatedParcel = res.data.parcel;
      setParcels((prev) =>
        prev.map((p) => (p._id === updatedParcel._id ? updatedParcel : p))
      );
      setNotice(`Parcel ${updatedParcel.trackingId} moved to "${updatedParcel.status}".`);
    } catch {
      setError('Network error while updating parcel status.');
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1>Agent Operations Panel</h1>
          <p className="page-subtitle">
            Manage hub availability and advance active shipments through delivery milestones.
          </p>
        </div>
        <button type="button" className="btn btn-outline" onClick={loadDashboard}>
          Refresh Data {cacheState ? `(Hubs X-Cache: ${cacheState})` : ''}
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      {loading ? (
        <div className="state-box">
          <div className="spinner" aria-hidden="true" />
          <p>Loading agent operations data...</p>
        </div>
      ) : (
        <div className="agent-stack">
          <div className="card">
            <h2 className="card-title">Courier Hubs ({hubs.length})</h2>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Hub Name</th>
                    <th>City</th>
                    <th>Pincode</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {hubs.map((hub) => (
                    <tr key={hub._id}>
                      <td>{hub.name}</td>
                      <td>{hub.city}</td>
                      <td>{hub.pincode}</td>
                      <td>
                        <span
                          className={`badge ${
                            hub.isOperational ? 'badge-operational' : 'badge-inactive'
                          }`}
                        >
                          {hub.isOperational ? 'Operational' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => handleToggleHub(hub._id)}
                        >
                          {hub.isOperational ? 'Disable Hub' : 'Activate Hub'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <h2 className="card-title">Parcel Dispatch Queue ({parcels.length})</h2>
            {parcels.length === 0 ? (
              <p className="empty-text">No parcels booked yet.</p>
            ) : (
              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Tracking ID</th>
                      <th>Customer</th>
                      <th>Origin Hub</th>
                      <th>Destination</th>
                      <th>Service</th>
                      <th>Status</th>
                      <th>Next Step</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parcels.map((parcel) => {
                      const nextStatus = NEXT_STATUS_MAP[parcel.status];
                      return (
                        <tr key={parcel._id}>
                          <td>
                            <code>{parcel.trackingId}</code>
                          </td>
                          <td>{parcel.customerId?.name || 'Customer'}</td>
                          <td>{parcel.originHubId?.name || 'Hub'}</td>
                          <td>{parcel.destinationCity}</td>
                          <td className="capitalize">{parcel.serviceType}</td>
                          <td>
                            <span className="badge badge-neutral">{parcel.status}</span>
                          </td>
                          <td>
                            {nextStatus ? (
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() => handleAdvanceStatus(parcel)}
                              >
                                Mark {nextStatus}
                              </button>
                            ) : (
                              <span className="muted-label">Finalized</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default AgentPanel;
