import React, { useState } from 'react';
import axios from 'axios';

const AdminPanel = () => {
  const [flight, setFlight] = useState({
    airline: '', flight_no: '', source: '', destination: '',
    departure_time: '', arrival_time: '', price: ''
  });
  const [adminPassword, setAdminPassword] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [msg, setMsg] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...flight,
        admin_password: adminPassword,
        price: parseFloat(flight.price),
        departure_time: new Date(flight.departure_time).toISOString(),
        arrival_time: new Date(flight.arrival_time).toISOString(),
      };
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      await axios.post(`${API_URL}/api/admin/flights`, payload);
      setMsg({ type: 'success', text: 'Flight added successfully to Database!' });
      setFlight({ airline: '', flight_no: '', source: '', destination: '', departure_time: '', arrival_time: '', price: '' });
    } catch (err) {
      console.error(err);
      if (err.response && err.response.status === 403) {
         setMsg({ type: 'error', text: 'Forbidden: Invalid Admin Password!' });
         setIsUnlocked(false);
      } else {
         setMsg({ type: 'error', text: 'Failed to add flight.' });
      }
    }
  };

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 0', maxWidth: '600px' }}>
      <div className="card glass-surface">
        <h2 style={{ marginBottom: '1.5rem' }}>Admin Control Panel</h2>
        {msg && <p style={{ color: msg.type === 'error' ? 'var(--color-error)' : 'var(--color-success)', marginBottom: '1rem', fontWeight: 'bold' }}>{msg.text}</p>}

        {!isUnlocked ? (
          <form onSubmit={(e) => { e.preventDefault(); setIsUnlocked(true); }}>
            <div className="input-group">
              <label className="input-label">System Admin Password</label>
              <input type="password" className="input-field" value={adminPassword} onChange={e => setAdminPassword(e.target.value)} required placeholder="Enter developer password" />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Unlock Dashboard</button>
          </form>
        ) : (

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label className="input-label">Airline Name</label>
            <input type="text" className="input-field" value={flight.airline} onChange={e => setFlight({...flight, airline: e.target.value})} required />
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div className="input-group" style={{ flex: 1 }}>
              <label className="input-label">Flight Number</label>
              <input type="text" className="input-field" value={flight.flight_no} onChange={e => setFlight({...flight, flight_no: e.target.value})} required />
            </div>
            <div className="input-group" style={{ flex: 1 }}>
              <label className="input-label">Price (₹)</label>
              <input type="number" step="0.01" className="input-field" value={flight.price} onChange={e => setFlight({...flight, price: e.target.value})} required />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div className="input-group" style={{ flex: 1 }}>
              <label className="input-label">Source City</label>
              <input type="text" className="input-field" value={flight.source} onChange={e => setFlight({...flight, source: e.target.value})} required />
            </div>
            <div className="input-group" style={{ flex: 1 }}>
              <label className="input-label">Destination City</label>
              <input type="text" className="input-field" value={flight.destination} onChange={e => setFlight({...flight, destination: e.target.value})} required />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
            <div className="input-group" style={{ flex: 1 }}>
              <label className="input-label">Departure Time</label>
              <input type="datetime-local" className="input-field" value={flight.departure_time} onChange={e => setFlight({...flight, departure_time: e.target.value})} required />
            </div>
            <div className="input-group" style={{ flex: 1 }}>
              <label className="input-label">Arrival Time</label>
              <input type="datetime-local" className="input-field" value={flight.arrival_time} onChange={e => setFlight({...flight, arrival_time: e.target.value})} required />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Create Flight</button>
        </form>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;
