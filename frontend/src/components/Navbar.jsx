import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Plane, Radio, Ticket, ShieldCheck, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import socket from '../services/socket';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [wsConnected, setWsConnected] = useState(socket.connected);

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
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
      isActive
        ? 'bg-brand-50 text-brand-700'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-600 to-indigo-700 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
              <Plane className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-slate-900">SkyPulse</span>
              <span className="hidden sm:inline-block ml-1.5 text-xs font-medium text-brand-600 bg-brand-50 px-2 py-0.5 rounded-full">
                Air Booking
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <NavLink to="/" className={navLinkClass}>
              <Plane className="w-4 h-4" />
              Search Flights
            </NavLink>
            <NavLink to="/live-board" className={navLinkClass}>
              <Radio className="w-4 h-4" />
              Live Board
            </NavLink>
            {user && (
              <NavLink to="/my-bookings" className={navLinkClass}>
                <Ticket className="w-4 h-4" />
                My Bookings
              </NavLink>
            )}
            {user?.role === 'admin' && (
              <NavLink to="/admin" className={navLinkClass}>
                <ShieldCheck className="w-4 h-4" />
                Admin Panel
              </NavLink>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div
            title={wsConnected ? 'Real-time WebSocket sync active' : 'Reconnecting WebSocket...'}
            className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
              wsConnected
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-amber-50 text-amber-700 border-amber-200'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                wsConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
              }`}
            />
            {wsConnected ? 'Live Sync' : 'Offline'}
          </div>

          {user ? (
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-lg text-sm">
                <User className="w-4 h-4 text-slate-500" />
                <span className="font-medium text-slate-800">{user.name}</span>
                {user.role === 'admin' && (
                  <span className="text-[10px] uppercase tracking-wider font-bold bg-indigo-600 text-white px-1.5 py-0.5 rounded">
                    Admin
                  </span>
                )}
              </div>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3.5 py-1.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-3.5 py-1.5 rounded-lg text-sm font-medium bg-brand-600 text-white hover:bg-brand-700 shadow-sm transition-colors"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
