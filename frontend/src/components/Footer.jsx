import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plane, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="bg-navy-900 text-navy-200 mt-auto">
      <div className="container-page py-14 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-4">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center">
              <Plane className="w-5 h-5 text-skyBrand-500 -rotate-12" />
            </div>
            <span className="text-lg font-bold tracking-[0.18em] text-white">SKYPULSE</span>
          </Link>
          <p className="text-sm text-navy-300 max-w-sm leading-relaxed">
            Seamless international air travel booking with real-time WebSocket seat locking,
            transparent fares, and instant e-tickets.
          </p>
          <ul className="space-y-2 text-sm text-navy-300 pt-1">
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-skyBrand-200 shrink-0" />
              support@skypulse-air.com
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-skyBrand-200 shrink-0" />
              +44 20 7946 0921
            </li>
            <li className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-skyBrand-200 shrink-0" />
              Terminal 5, London Heathrow, UK
            </li>
          </ul>
        </div>

        <div className="lg:col-span-4 grid grid-cols-2 sm:grid-cols-3 gap-8">
          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Book</h4>
            <ul className="space-y-2 text-sm text-navy-300">
              <li>
                <a href="/#search" className="hover:text-white transition-colors">
                  Search Flights
                </a>
              </li>
              <li>
                <a href="/#destinations" className="hover:text-white transition-colors">
                  Destinations
                </a>
              </li>
              <li>
                <a href="/#offers" className="hover:text-white transition-colors">
                  Featured Offers
                </a>
              </li>
              <li>
                <Link to="/live-board" className="hover:text-white transition-colors">
                  Live Status Board
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Your Account</h4>
            <ul className="space-y-2 text-sm text-navy-300">
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition-colors">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/my-bookings" className="hover:text-white transition-colors">
                  My Bookings
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-white transition-colors">
                  Admin Console
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Company</h4>
            <ul className="space-y-2 text-sm text-navy-300">
              <li>
                <a href="/#why-skypulse" className="hover:text-white transition-colors">
                  Why SkyPulse
                </a>
              </li>
              <li>
                <span className="text-navy-400">24/7 Support</span>
              </li>
              <li>
                <span className="text-navy-400">Travel Policies</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="lg:col-span-4">
          <h4 className="text-sm font-semibold text-white mb-2">Fare Alerts</h4>
          <p className="text-sm text-navy-300 mb-4">
            Receive instant alerts when fares drop on your favourite international routes.
          </p>
          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="h-11 flex-1 rounded-lg bg-navy-800 border border-navy-700 px-3.5 text-sm text-white placeholder:text-navy-400 focus:border-skyBrand-500 focus:outline-none"
            />
            <button type="submit" className="btn btn-accent h-11 shrink-0">
              Subscribe
            </button>
          </form>
          {subscribed && (
            <p className="mt-2 text-xs text-skyBrand-200">
              Subscribed! You will receive SkyPulse fare updates.
            </p>
          )}
        </div>
      </div>

      <div className="border-t border-navy-800">
        <div className="container-page py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-navy-400">
          <p>© {new Date().getFullYear()} SkyPulse Airways. LHPK6019 Full-Stack Project.</p>
          <p>Photography via Unsplash • Real-time Socket.IO &amp; MongoDB</p>
        </div>
      </div>
    </footer>
  );
}
