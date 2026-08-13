import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Search, MapPin, Clock, Tag } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Browse = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    try {
      const { data } = await api.get('/listings');
      if (Array.isArray(data)) setListings(data);
    } catch (error) {
      console.error('Error fetching listings', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClaim = async (listing) => {
    if (!user) {
      navigate('/login');
      return;
    }
    setClaiming(listing._id);
    try {
      await api.post('/orders', {
        listingId: listing._id,
        scheduledPickupTime: listing.expiresAt // Defaulting to max time for now
      });
      alert('Request sent successfully! You can track it in your Orders.');
      fetchListings();
      navigate('/orders');
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || 'Failed to claim listing');
    } finally {
      setClaiming(null);
    }
  };

  const getTimeRemaining = (expiresAt) => {
    const now = new Date();
    const expiry = new Date(expiresAt);
    const diffHours = (expiry - now) / (1000 * 60 * 60);
    
    if (diffHours < 0) return 'Expired';
    if (diffHours < 1) return `${Math.round(diffHours * 60)} mins left`;
    return `${Math.round(diffHours)} hours left`;
  };

  const getUrgencyColor = (expiresAt) => {
    const now = new Date();
    const expiry = new Date(expiresAt);
    const diffHours = (expiry - now) / (1000 * 60 * 60);
    
    if (diffHours < 2) return 'var(--danger)'; // Red
    if (diffHours < 5) return 'var(--warning)'; // Amber
    return 'var(--accent-color)'; // Green
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header" style={{ marginBottom: '2rem' }}>
        <h1>Browse Surplus Food</h1>
        <p className="text-muted">Rescue perfectly good food from local suppliers before it goes to waste.</p>
      </div>

      {loading ? (
        <div className="flex-center">Loading available food...</div>
      ) : listings.length === 0 ? (
        <div className="flex-center" style={{ flexDirection: 'column', gap: '1rem', marginTop: '3rem' }}>
           <Search size={48} color="var(--text-secondary)" />
           <p className="text-muted">No active surplus listings nearby right now. Check back later!</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {listings.map(listing => {
            const isFree = listing.pricingType === 'free';
            const cardGlow = isFree ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)';
            const borderCol = isFree ? 'rgba(16, 185, 129, 0.5)' : 'rgba(245, 158, 11, 0.5)';
            const badgeBg = isFree ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)';
            const badgeCol = isFree ? 'var(--accent-color)' : '#f59e0b';

            return (
              <div 
                key={listing._id} 
                className="glass-panel" 
                style={{ 
                  boxShadow: `0 4px 20px -2px ${cardGlow}`, 
                  border: `1px solid ${borderCol}`,
                  display: 'flex', flexDirection: 'column', overflow: 'hidden',
                  transition: 'transform 0.2s',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
              >
                {/* Image Placeholder */}
                <div style={{ height: '160px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {listing.images && listing.images.length > 0 ? (
                    <img src={listing.images[0]} alt={listing.foodType} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span style={{ color: 'var(--text-secondary)' }}>No Image Provided</span>
                  )}
                </div>

                <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', flex: 1, gap: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 600 }}>{listing.foodType}</h3>
                    <span style={{ 
                      background: badgeBg, color: badgeCol, 
                      padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase'
                    }}>
                      {isFree ? 'Free' : `$${listing.price.toFixed(2)}`}
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Tag size={16} /> <span>{listing.quantity}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <MapPin size={16} /> <span>{listing.pickupLocation?.address || 'Location hidden until claimed'}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: getUrgencyColor(listing.expiresAt) }}>
                      <Clock size={16} /> <span style={{ fontWeight: 600 }}>Expires: {getTimeRemaining(listing.expiresAt)}</span>
                    </div>
                  </div>

                  <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--glass-border)' }}>
                     <p style={{ fontSize: '0.75rem', marginBottom: '0.75rem', color: 'var(--text-secondary)' }}>
                       Provided by <strong>{listing.supplierId?.name || 'Anonymous Supplier'}</strong>
                     </p>
                     <button 
                       className="btn btn-primary" 
                       style={{ width: '100%', background: badgeCol }}
                       onClick={() => handleClaim(listing)}
                       disabled={claiming === listing._id}
                     >
                       {claiming === listing._id ? 'Requesting...' : isFree ? 'Request to Claim' : 'Request to Buy'}
                     </button>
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

export default Browse;
