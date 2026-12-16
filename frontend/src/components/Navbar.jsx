import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Plane, LogOut, User, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import socket from '../services/socket';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [wsConnected, setWsConnected] = useState(socket.connected);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onConnect = () => setWsConnected(true);
    const onDisconnect = () => setWsConnected(false);

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
    };
  }, []);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `px-3.5 py-2 rounded-md text-sm font-medium transition-colors ${
      isActive
        ? 'bg-navy-50 text-navy-900'
        : 'text-navy-600 hover:text-navy-900 hover:bg-navy-50'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <nav className="container-page h-16 md:h-[72px] flex items-center justify-between gap-6">
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-9 h-9 rounded-lg bg-navy-900 flex items-center justify-center shadow-sm group-hover:bg-navy-800 transition-colors">
            <Plane className="w-5 h-5 text-skyBrand-200 -rotate-12" />
          </div>
          <span className="text-lg font-bold tracking-[0.18em] text-navy-900">
            SKYPULSE
          </span>
        </Link>

        <div className="hidden lg:flex items-center gap-1">
          <NavLink to="/" className={navLinkClass}>
            Home
          </NavLink>
          <a
            href="/#search"
            className="px-3.5 py-2 rounded-md text-sm font-medium text-navy-600 hover:text-navy-900 hover:bg-navy-50 transition-colors"
          >
            Book Flights
          </a>
          <NavLink to="/live-board" className={navLinkClass}>
            Live Board
          </NavLink>
          {user && (
            <NavLink to="/my-bookings" className={navLinkClass}>
              My Bookings
            </NavLink>
          )}
          {user?.role === 'admin' && (
            <NavLink to="/admin" className={navLinkClass}>
              Admin Panel
            </NavLink>
          )}
        </div>

        <div className="hidden lg:flex items-center gap-3">
          <div
            title={wsConnected ? 'Real-time WebSocket sync active' : 'Reconnecting WebSocket...'}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
              wsConnected
                ? 'bg-skyBrand-50 text-skyBrand-700 border-skyBrand-100'
                : 'bg-navy-50 text-navy-600 border-navy-200'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                wsConnected ? 'bg-skyBrand-500 animate-pulse' : 'bg-navy-400'
              }`}
            />
            {wsConnected ? 'Live Sync' : 'Offline'}
          </div>

          {user ? (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-navy-50 rounded-lg text-sm">
                <User className="w-4 h-4 text-navy-600" />
                <span className="font-medium text-navy-900">{user.name}</span>
                {user.role === 'admin' && (
                  <span className="text-[10px] uppercase tracking-wider font-bold bg-navy-900 text-white px-1.5 py-0.5 rounded">
                    Admin
                  </span>
                )}
              </div>
              <button
                onClick={handleLogout}
                className="btn btn-ghost text-navy-700 hover:text-red-600"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="btn btn-ghost">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary">
                Sign Up
              </Link>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden p-2 rounded-lg text-navy-700 hover:bg-navy-50"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </nav>

      {mobileOpen && (
        <div className="lg:hidden border-t border-line bg-white px-4 py-4 space-y-2">
          <NavLink
            to="/"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2 rounded-md text-sm font-medium text-navy-700 hover:bg-navy-50"
          >
            Home
          </NavLink>
          <NavLink
            to="/live-board"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2 rounded-md text-sm font-medium text-navy-700 hover:bg-navy-50"
          >
            Live Board
          </NavLink>
          {user && (
            <NavLink
              to="/my-bookings"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 rounded-md text-sm font-medium text-navy-700 hover:bg-navy-50"
            >
              My Bookings
            </NavLink>
          )}
          {user?.role === 'admin' && (
            <NavLink
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 rounded-md text-sm font-medium text-navy-700 hover:bg-navy-50"
            >
              Admin Panel
            </NavLink>
          )}
          <div className="pt-2 border-t border-line flex gap-2">
            {user ? (
              <button onClick={handleLogout} className="btn btn-outline w-full">
                Logout ({user.name})
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn btn-outline flex-1"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="btn btn-primary flex-1"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
