import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Plane, Clock, Search } from 'lucide-react';
import axios from 'axios';

const FlightResults = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [flights, setFlights] = useState([]);
  const [displayedFlights, setDisplayedFlights] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filter States
  const [sortBy, setSortBy] = useState('price_asc');
  const [maxPrice, setMaxPrice] = useState(150000);
  const [selectedAirline, setSelectedAirline] = useState('All');

  // Parse params
  const source = searchParams.get('source') || 'Any';
  const destination = searchParams.get('destination') || 'Any';
  
  useEffect(() => {
    const fetchFlights = async () => {
      try {
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
        const response = await axios.get(`${API_URL}/api/flights`);
        let fetchedFlights = response.data;
        
        // Simple client-side filtering if search params are provided and not 'Any'
        if (source && source !== 'Any') {
          fetchedFlights = fetchedFlights.filter(f => f.source.toLowerCase().includes(source.toLowerCase()));
        }
        if (destination && destination !== 'Any') {
          fetchedFlights = fetchedFlights.filter(f => f.destination.toLowerCase().includes(destination.toLowerCase()));
        }

        setFlights(fetchedFlights);
        setDisplayedFlights(fetchedFlights);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching flights", error);
        setLoading(false);
      }
    };
    
    fetchFlights();
  }, [source, destination]);

  useEffect(() => {
    let result = [...flights];

    // Filter by Max Price
    result = result.filter(f => f.price <= maxPrice);

    // Filter by Airline
    if (selectedAirline !== 'All') {
      result = result.filter(f => f.airline === selectedAirline);
    }

    // Sort
    if (sortBy === 'price_asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price_desc') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'duration') {
      result.sort((a, b) => {
        const durA = new Date(a.arrival_time) - new Date(a.departure_time);
        const durB = new Date(b.arrival_time) - new Date(b.departure_time);
        return durA - durB;
      });
    }

    setDisplayedFlights(result);
  }, [flights, maxPrice, selectedAirline, sortBy]);

  // Extract unique airlines for the filter dropdown
  const airlines = ['All', ...new Set(flights.map(f => f.airline))];

  const handleBook = (flightId) => {
    navigate(`/booking/${flightId}`);
  };

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 0' }}>
      <div className="search-summary glass-surface" style={{ padding: '1.5rem', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>
            {source} <Plane size={16} style={{ margin: '0 0.5rem', transform: 'rotate(90deg)' }}/> {destination}
          </h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>{displayedFlights.length} Flights Found</p>
        </div>
        <button className="btn btn-secondary" onClick={() => navigate('/')}>
          <Search size={16}/> Modify Search
        </button>
      </div>

      <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start' }}>
        {/* Sidebar Filters */}
        <div className="card glass-surface" style={{ width: '280px', flexShrink: 0, position: 'sticky', top: '2rem' }}>
          <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.5rem' }}>Filters & Sort</h3>
          
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>Sort By</label>
            <select className="input-field" value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={{ width: '100%', padding: '0.75rem', background: 'rgba(0,0,0,0.2)' }}>
              <option value="price_asc">Price (Lowest to Highest)</option>
              <option value="price_desc">Price (Highest to Lowest)</option>
              <option value="duration">Fastest Duration</option>
            </select>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>
              <span>Max Price</span>
              <span style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>₹{maxPrice}</span>
            </label>
            <input type="range" min="5000" max="250000" step="1000" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} style={{ width: '100%' }} />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>Airline</label>
            <select className="input-field" value={selectedAirline} onChange={(e) => setSelectedAirline(e.target.value)} style={{ width: '100%', padding: '0.75rem', background: 'rgba(0,0,0,0.2)' }}>
              {airlines.map(airline => (
                <option key={airline} value={airline}>{airline}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Main Content */}
        <div style={{ flex: 1 }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '4rem' }}>
              <div className="loader"></div>
              <p style={{ marginTop: '1rem', color: 'var(--color-text-muted)' }}>Searching best flights...</p>
            </div>
          ) : displayedFlights.length === 0 ? (
            <div className="card glass-surface" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
              <Search size={48} style={{ color: 'rgba(255,255,255,0.1)', margin: '0 auto 1.5rem auto' }} />
              <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>No flights match your filters</h3>
              <p style={{ color: 'var(--color-text-muted)' }}>Try adjusting your max price or selected airline.</p>
            </div>
          ) : (
            <div className="flight-list" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {displayedFlights.map(flight => {
            const dep = new Date(flight.departure_time);
            const arr = new Date(flight.arrival_time);
            const durationMs = arr - dep;
            const hours = Math.floor(durationMs / 3600000);
            const minutes = Math.floor((durationMs % 3600000) / 60000);
            const durationStr = `${hours}h ${minutes}m`;

            return (
              <div key={flight.id} className="card flight-card hover-lift" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem 2rem', background: 'rgba(30, 41, 59, 0.6)' }}>
                <div className="flight-info" style={{ display: 'flex', gap: '3rem', alignItems: 'center', flex: 1 }}>
                  <div style={{ minWidth: '120px' }}>
                    <h3 style={{ fontSize: '1.1rem', color: 'var(--color-primary)', fontWeight: '600' }}>{flight.airline}</h3>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', letterSpacing: '1px' }}>{flight.flight_no}</p>
                  </div>
                  
                  <div style={{ textAlign: 'right', flex: 1 }}>
                    <p style={{ fontWeight: '700', fontSize: '1.3rem', letterSpacing: '0.5px' }}>{dep.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>{flight.source}</p>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0 2rem', flex: 1.5 }}>
                    <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '0.5rem', fontWeight: '500' }}>
                      <Clock size={12} style={{ display: 'inline', marginRight: '6px', transform: 'translateY(-1px)' }}/>{durationStr}
                    </p>
                    <div style={{ width: '100%', height: '2px', background: 'linear-gradient(90deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.4) 50%, rgba(255,255,255,0.05) 100%)', position: 'relative' }}>
                      <Plane size={16} style={{ position: 'absolute', top: '-8px', left: '50%', transform: 'translateX(-50%)', color: 'var(--color-primary)' }}/>
                    </div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--color-success)', marginTop: '0.5rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Non-stop</p>
                  </div>

                  <div style={{ flex: 1 }}>
                    <p style={{ fontWeight: '700', fontSize: '1.3rem', letterSpacing: '0.5px' }}>{arr.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>{flight.destination}</p>
                  </div>
                </div>

                <div className="flight-action" style={{ textAlign: 'right', paddingLeft: '2rem', borderLeft: '1px solid rgba(255,255,255,0.1)' }}>
                  <p style={{ fontSize: '1.6rem', fontWeight: '800', color: '#fff', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '1rem', color: 'var(--color-text-muted)', fontWeight: '500' }}>₹</span>{flight.price}
                  </p>
                  <button className="btn btn-primary" onClick={() => handleBook(flight.id)} style={{ padding: '0.75rem 1.5rem', fontWeight: '600' }}>
                    Select Flight
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
      </div>
    </div>
  </div>
  );
};

export default FlightResults;
