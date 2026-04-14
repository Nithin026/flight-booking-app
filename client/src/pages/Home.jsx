import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Globe, Shield, Zap } from 'lucide-react';
import './Home.css';

const Home = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useState({
    source: '',
    destination: ''
  });

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams).toString();
    navigate(`/flights?${params}`);
  };

  return (
    <div className="home-container animate-fade-in">
      <div className="hero-section container">
        <div className="hero-content">
          <h1 className="hero-title">
            The world is waiting. <br/>
            <span className="text-gradient">Find your next flight.</span>
          </h1>
          <p className="hero-subtitle">
            Experience seamless booking, premium support, and the best prices on the market with SkyBook.
          </p>

          <div className="search-widget glass-surface">
            <form onSubmit={handleSearch} className="search-form">
              <div className="search-input-wrapper">
                <MapPin className="search-icon" size={20} />
                <div className="input-group">
                  <label className="input-label">From</label>
                  <input 
                    type="text" 
                    className="search-input" 
                    placeholder="Source City"
                    value={searchParams.source}
                    onChange={(e) => setSearchParams({...searchParams, source: e.target.value})}
                    required
                  />
                </div>
              </div>
              
              <div className="search-divider"></div>

              <div className="search-input-wrapper">
                <MapPin className="search-icon" size={20} />
                <div className="input-group">
                  <label className="input-label">To</label>
                  <input 
                    type="text" 
                    className="search-input" 
                    placeholder="Destination"
                    value={searchParams.destination}
                    onChange={(e) => setSearchParams({...searchParams, destination: e.target.value})}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary search-btn">
                <Search size={20} />
                Search Flights
              </button>
            </form>
          </div>
        </div>
      </div>
      
      {/* Trending Destinations Component */}
      <div className="container" style={{ padding: '5rem 0 2rem 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Trending Destinations</h2>
            <p style={{ color: 'var(--color-text-muted)' }}>Explore the most popular cities around the globe.</p>
          </div>
          <button className="btn btn-secondary" onClick={() => navigate('/flights')}>View All Flights</button>
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
          {[
            { city: 'Tokyo, Japan', price: 74617, img: 'linear-gradient(wrap)', bgUrl: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=600&q=80' },
            { city: 'Paris, France', price: 45567, img: 'linear-gradient(wrap)', bgUrl: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=600&q=80' },
            { city: 'New York, USA', price: 33117, img: 'linear-gradient(wrap)', bgUrl: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=600&q=80' }
          ].map((dest, i) => (
            <div key={i} className="card hover-lift" style={{ 
              height: '350px', padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
              backgroundImage: `linear-gradient(to top, rgba(15,23,42,1) 0%, rgba(15,23,42,0) 100%), url(${dest.bgUrl})`,
              backgroundSize: 'cover', backgroundPosition: 'center', border: '1px solid rgba(255,255,255,0.1)'
            }}>
               <h3 style={{ fontSize: '1.5rem', color: '#fff', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>{dest.city}</h3>
               <p style={{ color: 'var(--color-primary)', fontWeight: 'bold', fontSize: '1.1rem' }}>from ₹{dest.price}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Why Choose SkyBook */}
      <div className="container" style={{ padding: '4rem 0 6rem 0' }}>
         <h2 style={{ fontSize: '2rem', marginBottom: '3rem', textAlign: 'center' }}>Why Choose SkyBook?</h2>
         <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
           <div className="card glass-surface" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
             <Globe size={48} style={{ color: 'var(--color-primary)', margin: '0 auto 1.5rem auto' }} />
             <h3 style={{ marginBottom: '1rem', fontSize: '1.25rem' }}>Global Coverage</h3>
             <p style={{ color: 'var(--color-text-muted)' }}>Access thousands of routes and destinations across every continent effortlessly.</p>
           </div>
           <div className="card glass-surface" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
             <Zap size={48} style={{ color: 'var(--color-primary)', margin: '0 auto 1.5rem auto' }} />
             <h3 style={{ marginBottom: '1rem', fontSize: '1.25rem' }}>Instant Booking</h3>
             <p style={{ color: 'var(--color-text-muted)' }}>Experience lightning-fast reservations and real-time interactive seat maps.</p>
           </div>
           <div className="card glass-surface" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
             <Shield size={48} style={{ color: 'var(--color-primary)', margin: '0 auto 1.5rem auto' }} />
             <h3 style={{ marginBottom: '1rem', fontSize: '1.25rem' }}>Secure Payments</h3>
             <p style={{ color: 'var(--color-text-muted)' }}>Your transactions are protected by industry-leading end-to-end security.</p>
           </div>
         </div>
      </div>
      
      {/* Background decoration elements */}
      <div className="bg-glow bg-glow-1"></div>
      <div className="bg-glow bg-glow-2"></div>
    </div>
  );
};

export default Home;
