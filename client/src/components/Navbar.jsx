import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PlaneTakeoff, UserCircle, LogOut } from 'lucide-react';
import { supabase } from '../supabaseClient';
import './Navbar.css';

const Navbar = () => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Check active session on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    // Listen for auth changes (login/logout)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="container nav-content">
        <Link to="/" className="brand">
          <PlaneTakeoff className="brand-icon" size={32} />
          <span className="brand-text text-gradient">SkyBook</span>
        </Link>
        <div className="nav-links">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/flights" className="nav-link">Explore Flights</Link>
          <div className="nav-actions">
            {user ? (
              <>
                <Link to="/profile" className="nav-link" style={{ marginRight: '1rem', color: 'var(--color-primary)', fontWeight: '600' }}>My Bookings</Link>
                <span className="nav-link" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <UserCircle size={20} />
                  Hi, {user.user_metadata?.full_name?.split(' ')[0] || 'User'}
                </span>
                <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
                  <LogOut size={16} /> Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-secondary">Login</Link>
                <Link to="/register" className="btn btn-primary">Sign Up</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
