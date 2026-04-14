import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Plane, Calendar, CreditCard, ChevronRight } from 'lucide-react';
import { supabase } from '../supabaseClient';
import './Home.css'; // Reusing some base styles

const Profile = () => {
  const navigate = useNavigate();
  const [userMenu, setUserMenu] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Verify user is logged in
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate('/login');
      } else {
        setUserMenu(session.user);
        fetchBookings(session.user.id);
      }
    });
  }, [navigate]);

  const fetchBookings = async (userId) => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await axios.get(`${API_URL}/api/my-bookings/${userId}`);
      setBookings(response.data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching bookings:", err);
      // Even on fail, stop loading
      setLoading(false);
    }
  };

  if (!userMenu || loading) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '6rem 0' }}>
        <div className="loader"></div>
        <p style={{ marginTop: '1rem', color: 'var(--color-text-muted)' }}>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="container animate-fade-in" style={{ padding: '3rem 0', maxWidth: '1000px' }}>
      <div style={{ marginBottom: '3rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>My Dashboard</h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '1.1rem' }}>
          Welcome back, <strong style={{ color: 'var(--color-primary)' }}>{userMenu.email}</strong>
        </p>
      </div>

      <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <Calendar style={{ color: 'var(--color-primary)' }} /> Booking History
      </h2>

      {bookings.length === 0 ? (
        <div className="card glass-surface" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <Plane size={48} style={{ color: 'rgba(255,255,255,0.1)', margin: '0 auto 1.5rem auto' }} />
          <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>No past bookings found</h3>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem' }}>You haven't booked any flights with SkyBook yet.</p>
          <button className="btn btn-primary" onClick={() => navigate('/')}>Find a Flight</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: '1.5rem' }}>
          {bookings.map((booking) => {
            const flight = booking.flights || {};
            const payment = (booking.payments && booking.payments[0]) || {}; // grab first payment
            
            const depDate = flight.departure_time ? new Date(flight.departure_time).toLocaleDateString() : 'N/A';
            const depTime = flight.departure_time ? new Date(flight.departure_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'N/A';

            return (
              <div key={booking.id} className="card hover-lift" style={{ background: 'rgba(30, 41, 59, 0.4)', padding: '0' }}>
                <div style={{ padding: '1.5rem', borderBottom: '1px dashed rgba(255,255,255,0.1)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                    <div>
                      <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--color-text-muted)', display: 'block', marginBottom: '0.25rem' }}>E-Ticket</span>
                      <h3 style={{ fontSize: '1.2rem', color: '#fff' }}>{flight.airline || 'Unknown Airline'}</h3>
                      <p style={{ fontSize: '0.9rem', color: 'var(--color-primary)', fontWeight: '600' }}>Flight {flight.flight_no}</p>
                    </div>
                    <div style={{ background: booking.status === 'confirmed' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', padding: '0.25rem 0.75rem', borderRadius: '100px', border: `1px solid ${booking.status === 'confirmed' ? 'var(--color-success)' : 'var(--color-error)'}` }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: '600', color: booking.status === 'confirmed' ? 'var(--color-success)' : 'var(--color-error)', textTransform: 'uppercase' }}>{booking.status}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                      <p style={{ fontSize: '1.5rem', fontWeight: '700' }}>{flight.source}</p>
                      <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{depDate}</p>
                    </div>
                    <div style={{ padding: '0 1rem', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <Plane size={16} style={{ color: 'rgba(255,255,255,0.2)', marginBottom: '0.5rem', transform: 'rotate(90deg)' }} />
                      <div style={{ width: '100%', height: '1px', background: 'rgba(255,255,255,0.1)' }}></div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ fontSize: '1.5rem', fontWeight: '700' }}>{flight.destination}</p>
                      <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{depTime}</p>
                    </div>
                  </div>
                </div>
                
                <div style={{ padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.2)', borderBottomLeftRadius: '0.75rem', borderBottomRightRadius: '0.75rem' }}>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                     <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>Passenger</span>
                     <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>{booking.passenger_name}</span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--color-primary)' }}>₹{payment.amount || '0'}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Profile;
