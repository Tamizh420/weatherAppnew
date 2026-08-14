import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Search, MapPin, Clock, Tag } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Browse = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(null);
  const [radius, setRadius] = useState('10'); // Default 10km radius
  const [userLocation, setUserLocation] = useState({ lat: null, lng: null });

  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // If user has stored geolocation, use it, else try browser geolocation
    if (user?.geolocation?.lat && user?.geolocation?.lng) {
      setUserLocation(user.geolocation);
    } else if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => console.log('Location error:', err)
      );
    }
  }, [user]);

  useEffect(() => {
    fetchListings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [radius, userLocation.lat]); // Refetch when radius or location changes

  const fetchListings = async () => {
    setLoading(true);
    try {
      let url = '/listings';
      if (userLocation.lat && userLocation.lng) {
        url += `?lat=${userLocation.lat}&lng=${userLocation.lng}&radius=${radius}`;
      }
      
      const { data } = await api.get(url);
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
    
    if (diffHours < 2) return 'text-red-500';
    if (diffHours < 5) return 'text-orange-500';
    return 'text-app-primary';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
        <div>
          <h1 className="text-3xl font-semibold text-app-text tracking-tight">Browse Surplus Food</h1>
          <p className="text-app-text-muted mt-2">Rescue perfectly good food from local suppliers before it goes to waste.</p>
        </div>
        
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl shadow-sm border border-app-border">
          <MapPin size={18} className="text-app-primary" />
          <span className="text-sm font-medium text-app-text">Search within:</span>
          <select 
            value={radius} 
            onChange={(e) => setRadius(e.target.value)} 
            className="text-sm font-semibold text-app-text bg-transparent border-none focus:ring-0 cursor-pointer outline-none"
          >
            <option value="5">5 km</option>
            <option value="10">10 km</option>
            <option value="25">25 km</option>
            <option value="50">50 km</option>
            <option value="10000">Anywhere</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24 text-app-text-muted text-lg animate-pulse font-medium">Loading available food...</div>
      ) : listings.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-app-text-muted gap-4 glass-panel rounded-2xl bg-white/50">
           <Search size={48} className="text-gray-300" />
           <p className="text-lg font-medium">No active surplus listings nearby right now. Check back later!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-10">
          {listings.map(listing => {
            const isFree = listing.pricingType === 'free';
            const badgeClass = isFree ? 'badge-free' : 'badge-paid';
            const btnClass = isFree ? 'btn-primary' : 'btn-accent';

            return (
              <div 
                key={listing._id} 
                className="glass-panel rounded-2xl overflow-hidden flex flex-col group glass-panel-hover"
              >
                {/* Image Placeholder */}
                <div className="h-48 bg-gray-50 flex items-center justify-center relative overflow-hidden border-b border-app-border">
                  {listing.images && listing.images.length > 0 ? (
                    <img 
                       src={listing.images[0].startsWith('/uploads') ? `http://localhost:5000${listing.images[0]}` : listing.images[0]} 
                       alt={listing.foodType} 
                       className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                    />
                  ) : (
                    <span className="text-gray-400 font-medium tracking-wide uppercase text-xs">No Image</span>
                  )}
                  
                  <div className="absolute top-3 right-3">
                    <span className={`badge ${badgeClass} text-xs shadow-sm`}>
                      {isFree ? 'Free' : `$${listing.price.toFixed(2)}`}
                    </span>
                  </div>
                </div>

                <div className="p-6 flex flex-col flex-1 gap-4 bg-white relative">
                  <h3 className="text-lg font-semibold text-app-text leading-tight">{listing.foodType}</h3>

                  <div className="flex flex-col gap-3 text-sm text-app-text-muted mt-1">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center shrink-0 border border-gray-100"><Tag size={16} className="text-app-text-muted" /></div>
                      <span className="text-app-text font-medium">{listing.quantity}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center shrink-0 border border-gray-100"><MapPin size={16} className="text-app-text-muted" /></div>
                      <span className="truncate text-app-text">
                        {listing.pickupLocation?.address || 'Location hidden'}
                        {listing.distanceKm !== undefined && <span className="text-app-text-muted ml-1">({listing.distanceKm.toFixed(1)} km)</span>}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center shrink-0 border border-gray-100"><Clock size={16} className="text-app-text-muted" /></div>
                      <span className={`font-medium ${getUrgencyColor(listing.expiresAt).replace('text-red-500', 'text-red-600').replace('text-orange-500', 'text-amber-600')}`}>Expires: {getTimeRemaining(listing.expiresAt)}</span>
                    </div>
                  </div>

                  <div className="mt-auto pt-5 border-t border-app-border">
                     <p className="text-xs text-app-text-muted mb-4 flex items-center gap-2 font-medium">
                       Provider: <span className="text-app-text font-semibold">{listing.supplierId?.name || 'Anonymous'}</span>
                     </p>
                     <button 
                       className={`w-full py-3 ${btnClass}`}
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
