import { useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { customer, token, role, logout } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => (location.pathname === path ? 'nav-link active' : 'nav-link');

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={token ? (role === 'agent' ? '/agent' : '/my-parcels') : '/'} className="brand">
          <span className="brand-mark">SP</span>
          <span className="brand-text">SwiftParcel</span>
        </Link>

        {token ? (
          <nav className="nav-links" aria-label="Main navigation">
            {role === 'customer' && (
              <>
                <Link to="/book" className={isActive('/book')}>
                  Book Parcel
                </Link>
                <Link to="/my-parcels" className={isActive('/my-parcels')}>
                  My Parcels
                </Link>
              </>
            )}

            {role === 'agent' && (
              <Link to="/agent" className={isActive('/agent')}>
                Agent Panel
              </Link>
            )}

            <div className="nav-user">
              <span className="user-pill">
                {customer?.name} <span className="role-tag">{role}</span>
              </span>
              <button type="button" onClick={handleLogout} className="btn btn-outline btn-sm">
                Logout
              </button>
            </div>
          </nav>
        ) : (
          <nav className="nav-links" aria-label="Main navigation">
            <Link to="/" className={isActive('/')}>
              Sign In
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Navbar;
