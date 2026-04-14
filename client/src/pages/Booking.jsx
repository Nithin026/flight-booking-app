import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CreditCard, CheckCircle } from 'lucide-react';
import axios from 'axios';
import { supabase } from '../supabaseClient';

const Booking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [step, setStep] = useState(1); 
  const [isProcessing, setIsProcessing] = useState(false);
  const [passenger, setPassenger] = useState({ name: '', dob: '', passport: '' });
  const [selectedSeat, setSelectedSeat] = useState(null);
  
  // Create a 5x4 mock seat grid
  const mockSeats = Array.from({ length: 20 }, (_, i) => {
    const row = Math.floor(i / 4) + 1;
    const col = ['A', 'B', 'C', 'D'][i % 4];
    // Randomly occupy some seats, leave deterministic others
    return { id: `${row}${col}`, isOccupied: (i % 7 === 0 || i === 5 || i === 12) };
  });
  
  const [flight, setFlight] = useState(null);
  const [userMenu, setUserMenu] = useState(null);
  
  useEffect(() => {
    // Get user session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        alert('You must be logged in to book a flight.');
        navigate('/login');
      } else {
        setUserMenu(session.user);
      }
    });

    // Fetch flight details
    const fetchFlight = async () => {
      try {
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
        const response = await axios.get(`${API_URL}/api/flights/${id}`);
        setFlight(response.data);
      } catch (err) {
        console.error("Error fetching specific flight:", err);
      }
    }
    fetchFlight();
  }, [id, navigate]);

  const handleNext = (e) => {
    e.preventDefault();
    setStep(2);
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    setIsProcessing(true);
    
    try {
      // Create actual booking record in Supabase via backend API
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      await axios.post(`${API_URL}/api/bookings`, {
        user_id: userMenu.id,
        flight_id: flight.id,
        passenger_name: passenger.name,
        passport_number: passenger.passport,
        price: flight.price
      });
      
      // Simulate real-world bank processing time (2.5 seconds)
      setTimeout(() => {
        setIsProcessing(false);
        setStep(4);
      }, 2500);
    } catch (err) {
      console.error("Booking Error:", err);
      setIsProcessing(false);
      alert('Failed to process booking.');
    }
  };

  if (!flight) return <div className="container" style={{padding: '4rem', textAlign: 'center'}}>Loading Flight Details...</div>;

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 0', maxWidth: '800px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div style={{ color: step >= 1 ? 'var(--color-primary)' : 'var(--color-text-muted)', fontSize: '0.9rem' }}>1. Passenger</div>
        <div style={{ color: step >= 2 ? 'var(--color-primary)' : 'var(--color-text-muted)', fontSize: '0.9rem' }}>2. Seat Map</div>
        <div style={{ color: step >= 3 ? 'var(--color-primary)' : 'var(--color-text-muted)', fontSize: '0.9rem' }}>3. Payment</div>
        <div style={{ color: step >= 4 ? 'var(--color-success)' : 'var(--color-text-muted)', fontSize: '0.9rem' }}>4. Confirmed</div>
      </div>

      <div className="card glass-surface">
        {step === 1 && (
          <div>
            <h2 style={{ marginBottom: '1.5rem' }}>Passenger Details</h2>
            <form onSubmit={handleNext}>
              <div className="input-group">
                <label className="input-label">Full Name as per Passport</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={passenger.name}
                  onChange={(e) => setPassenger({...passenger, name: e.target.value})}
                  required 
                />
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <div className="input-group" style={{ flex: 1 }}>
                  <label className="input-label">Date of Birth</label>
                  <input 
                    type="date" 
                    className="input-field" 
                    value={passenger.dob}
                    onChange={(e) => setPassenger({...passenger, dob: e.target.value})}
                    required 
                  />
                </div>
                <div className="input-group" style={{ flex: 1 }}>
                  <label className="input-label">Passport Number</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    value={passenger.passport}
                    onChange={(e) => setPassenger({...passenger, passport: e.target.value})}
                    required 
                  />
                </div>
              </div>
              <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: '1.25rem' }}>Total: <strong style={{ color: 'var(--color-primary)' }}>₹{flight.price}</strong></div>
                <button type="submit" className="btn btn-primary">Continue to Seat Selection</button>
              </div>
            </form>
          </div>
        )}

        {step === 2 && (
          <div className="animate-fade-in">
            <h2 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>Select Your Seat</h2>
            
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
              <div style={{ background: 'rgba(30, 41, 59, 0.4)', padding: '2rem', borderRadius: '40px', border: '2px solid rgba(255,255,255,0.05)', maxWidth: '300px' }}>
                {/* Cockpit Indicator */}
                <div style={{ textAlign: 'center', marginBottom: '2rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem' }}>
                   <div style={{ width: '40px', height: '10px', background: 'rgba(255,255,255,0.1)', margin: '0 auto', borderRadius: '10px' }}></div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 20px 1fr 1fr', gap: '0.75rem', justifyContent: 'center' }}>
                  {mockSeats.map((seat, index) => {
                    const isAisle = (index % 4 === 1); // After col B
                    return (
                      <React.Fragment key={seat.id}>
                        <button
                          type="button"
                          disabled={seat.isOccupied}
                          onClick={() => setSelectedSeat(seat.id)}
                          style={{
                            height: '40px', width: '40px', borderRadius: '8px', border: 'none', cursor: seat.isOccupied ? 'not-allowed' : 'pointer',
                            background: seat.isOccupied ? '#334155' : selectedSeat === seat.id ? 'var(--color-primary)' : 'rgba(255,255,255,0.1)',
                            color: seat.isOccupied ? '#64748b' : '#fff', transition: 'all 0.2s', fontWeight: 'bold', fontSize: '0.85rem'
                          }}
                        >
                          {seat.id}
                        </button>
                        {isAisle && <div style={{ width: '20px' }}></div>}
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', marginBottom: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><div style={{ width: '16px', height: '16px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px' }}></div> <span style={{ fontSize: '0.85rem' }}>Available</span></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><div style={{ width: '16px', height: '16px', background: '#334155', borderRadius: '4px' }}></div> <span style={{ fontSize: '0.85rem' }}>Occupied</span></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><div style={{ width: '16px', height: '16px', background: 'var(--color-primary)', borderRadius: '4px' }}></div> <span style={{ fontSize: '0.85rem' }}>Selected</span></div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setStep(1)}>Back</button>
              <button type="button" className="btn btn-primary" disabled={!selectedSeat} onClick={() => setStep(3)}>Continue to Payment</button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="animate-fade-in">
            <h2 style={{ marginBottom: '1.5rem' }}>Payment Information</h2>
            <div className="card" style={{ background: 'rgba(15, 23, 42, 0.4)', marginBottom: '1.5rem' }}>
              <p>Flight <strong>{flight.flight_no}</strong> with <strong>{flight.airline}</strong></p>
              <p style={{ fontSize: '1.25rem', marginTop: '0.5rem' }}>Amount to pay: <strong style={{ color: 'var(--color-primary)' }}>₹{flight.price}</strong></p>
            </div>
            <form onSubmit={handlePayment}>
              <div className="input-group">
                <label className="input-label">Card Number</label>
                <div style={{ position: 'relative' }}>
                  <CreditCard size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                  <input type="text" className="input-field" style={{ width: '100%', paddingLeft: '2.5rem' }} placeholder="0000 0000 0000 0000" required />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                <div className="input-group" style={{ flex: 1 }}>
                  <label className="input-label">Expiry Date</label>
                  <input type="text" className="input-field" placeholder="MM/YY" required />
                </div>
                <div className="input-group" style={{ flex: 1 }}>
                  <label className="input-label">CVV</label>
                  <input type="text" className="input-field" placeholder="123" required />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setStep(2)} disabled={isProcessing}>Back</button>
                <button type="submit" className="btn btn-primary" disabled={isProcessing} style={{ minWidth: '150px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  {isProcessing ? <div className="loader" style={{ width: '20px', height: '20px', borderWidth: '3px' }}></div> : `Pay ₹${flight.price}`}
                </button>
              </div>
            </form>
          </div>
        )}

        {step === 4 && (
          <div className="animate-fade-in" style={{ textAlign: 'center', padding: '3rem 0' }}>
            <CheckCircle size={72} style={{ color: 'var(--color-success)', margin: '0 auto 1.5rem auto', filter: 'drop-shadow(0 0 10px rgba(16, 185, 129, 0.4))' }} />
            <h2 style={{ marginBottom: '0.5rem', fontSize: '2rem' }}>Payment Successful!</h2>
            <p style={{ color: 'var(--color-primary)', fontWeight: '600', marginBottom: '2rem', fontSize: '1.2rem' }}>
              ₹{flight.price} INR
            </p>
            
            <div className="card" style={{ background: 'rgba(30, 41, 59, 0.4)', textAlign: 'left', maxWidth: '400px', margin: '0 auto 2rem auto', padding: '1.5rem', border: '1px dashed rgba(255,255,255,0.2)' }}>
              <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.5rem', marginBottom: '1rem', fontSize: '1.1rem' }}>E-Ticket Receipt</h3>
              <p style={{ marginBottom: '0.5rem' }}><span style={{ color: 'var(--color-text-muted)', display: 'inline-block', width: '120px' }}>Passenger:</span> <strong>{passenger.name}</strong></p>
              <p style={{ marginBottom: '0.5rem' }}><span style={{ color: 'var(--color-text-muted)', display: 'inline-block', width: '120px' }}>Flight No:</span> <strong>{flight.flight_no}</strong></p>
              <p style={{ marginBottom: '0.5rem' }}><span style={{ color: 'var(--color-text-muted)', display: 'inline-block', width: '120px' }}>Airline:</span> <strong>{flight.airline}</strong></p>
              <p style={{ marginBottom: '0.5rem' }}><span style={{ color: 'var(--color-text-muted)', display: 'inline-block', width: '120px' }}>Seat Number:</span> <strong style={{ color: 'var(--color-primary)' }}>{selectedSeat}</strong></p>
              <p><span style={{ color: 'var(--color-text-muted)', display: 'inline-block', width: '120px' }}>Status:</span> <strong style={{ color: 'var(--color-success)' }}>Confirmed</strong></p>
            </div>
            
            <button className="btn btn-primary" onClick={() => navigate('/')} style={{ padding: '0.75rem 2rem' }}>Return to Home</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Booking;
