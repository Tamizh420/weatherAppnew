import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Search, MapPin, Clock, Tag, Map, Grid, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix leaflet icon issue
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const ChangeView = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center.lat && center.lng) {
      map.setView([center.lat, center.lng], map.getZoom());
    }
  }, [center, map]);
  return null;
};

const Browse = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(null);
  
  // Filters & Sorting
  const [radius, setRadius] = useState('10');
  const [pricingType, setPricingType] = useState('');
  const [foodType, setFoodType] = useState('');
  const [sort, setSort] = useState('nearest');
  
  // UI State
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'map'
  
  // Location State
  const [userLocation, setUserLocation] = useState({ lat: null, lng: null });
  const [locationError, setLocationError] = useState(false);

  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.geolocation?.lat && user?.geolocation?.lng) {
      setUserLocation(user.geolocation);
    } else if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          setLocationError(false);
        },
        (err) => {
          console.log('Location error:', err);
          setLocationError(true);
          // Default to a central location or leave null
        }
      );
    } else {
      setLocationError(true);
    }
  }, [user]);

  useEffect(() => {
    fetchListings();
  }, [radius, userLocation.lat, pricingType, foodType, sort]);

  const fetchListings = async () => {
    setLoading(true);
    try {
      let url = '/listings';
      
      // If we have location, use the new geospatial endpoint
      if (userLocation.lat && userLocation.lng) {
        url = `/listings/nearby?latitude=${userLocation.lat}&longitude=${userLocation.lng}&radius=${radius}&sort=${sort}`;
      } else {
        url = `/listings?sort=${sort}`; // Fallback (might not sort by nearest)
      }

      if (pricingType) url += `&pricingType=${pricingType}`;
      if (foodType) url += `&foodType=${foodType}`;
      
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
        scheduledPickupTime: listing.expiresAt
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
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-4">
        <div>
          <h1 className="text-3xl font-semibold text-app-text tracking-tight">Discover Surplus Food</h1>
          <p className="text-app-text-muted mt-2">Find and rescue perfectly good food nearby before it goes to waste.</p>
        </div>
        
        <div className="flex bg-gray-100 p-1 rounded-xl">
            <button 
                onClick={() => setViewMode('grid')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${viewMode === 'grid' ? 'bg-white text-app-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
                <Grid size={16} /> List
            </button>
            <button 
                onClick={() => setViewMode('map')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${viewMode === 'map' ? 'bg-white text-app-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
                <Map size={16} /> Map
            </button>
        </div>
      </div>

      {locationError && (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-xl flex items-start gap-3">
              <AlertCircle className="shrink-0 mt-0.5" size={18} />
              <div className="text-sm">
                  <strong>Location access denied.</strong> We cannot automatically show you nearby listings. Please enable location permissions in your browser or search manually.
              </div>
          </div>
      )}

      {/* Filters Toolbar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-app-border flex flex-wrap gap-4 items-center">
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <Search size={18} className="text-gray-400" />
          <input 
             type="text" 
             placeholder="Search food type (e.g. Bread, Rice)..." 
             value={foodType}
             onChange={(e) => setFoodType(e.target.value)}
             className="w-full bg-transparent border-none text-sm outline-none placeholder-gray-400"
          />
        </div>
        
        <div className="h-6 w-px bg-gray-200 hidden md:block"></div>

        <select value={pricingType} onChange={(e) => setPricingType(e.target.value)} className="text-sm border-none bg-gray-50 rounded-lg px-3 py-2 outline-none">
            <option value="">All Prices</option>
            <option value="free">Free Only</option>
            <option value="paid">Paid Only</option>
        </select>

        <select value={radius} onChange={(e) => setRadius(e.target.value)} className="text-sm border-none bg-gray-50 rounded-lg px-3 py-2 outline-none">
            <option value="5">Within 5 km</option>
            <option value="10">Within 10 km</option>
            <option value="25">Within 25 km</option>
            <option value="50">Within 50 km</option>
        </select>

        <select value={sort} onChange={(e) => setSort(e.target.value)} className="text-sm border-none bg-gray-50 rounded-lg px-3 py-2 outline-none">
            <option value="nearest">Nearest First</option>
            <option value="recent">Recently Added</option>
            <option value="expiring">Expiring Soon</option>
            <option value="price">Lowest Price</option>
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24 text-app-text-muted text-lg animate-pulse font-medium">Loading nearby food...</div>
      ) : listings.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-app-text-muted gap-4 glass-panel rounded-2xl bg-white/50">
           <Search size={48} className="text-gray-300" />
           <p className="text-lg font-medium">No active surplus listings found matching your criteria.</p>
        </div>
      ) : viewMode === 'map' ? (
        <div className="h-[600px] w-full rounded-2xl overflow-hidden shadow-sm border border-app-border relative z-0">
            {userLocation.lat && userLocation.lng ? (
                <MapContainer center={[userLocation.lat, userLocation.lng]} zoom={12} style={{ height: '100%', width: '100%' }}>
                    <ChangeView center={userLocation} />
                    <TileLayer url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" attribution='&copy; OpenStreetMap contributors' />
                    
                    {/* User Location Marker */}
                    <Marker position={[userLocation.lat, userLocation.lng]}>
                        <Popup><strong>You are here</strong></Popup>
                    </Marker>

                    {/* Listings Markers */}
                    {listings.map(listing => {
                        const coords = listing.pickupLocation?.location?.coordinates;
                        if (!coords || coords.length !== 2) return null;
                        return (
                            <Marker key={listing._id} position={[coords[1], coords[0]]}>
                                <Popup>
                                    <div className="flex flex-col gap-1 min-w-[150px]">
                                        <h3 className="font-semibold text-sm m-0">{listing.foodType}</h3>
                                        <p className="text-xs text-gray-500 m-0">{listing.quantity} • {listing.pricingType === 'free' ? 'Free' : `$${listing.price}`}</p>
                                        {listing.distanceKm && <p className="text-xs font-medium text-app-primary m-0 mt-1">{listing.distanceKm.toFixed(1)} km away</p>}
                                        <button 
                                            onClick={() => {
                                                if (user && listing.supplierId && user._id === (listing.supplierId._id || listing.supplierId)) return;
                                                handleClaim(listing);
                                            }}
                                            className={`mt-2 text-xs bg-app-primary text-white py-1 px-2 rounded font-medium ${(user && listing.supplierId && user._id === (listing.supplierId._id || listing.supplierId)) ? 'opacity-50 cursor-not-allowed' : ''}`}
                                            disabled={user && listing.supplierId && user._id === (listing.supplierId._id || listing.supplierId)}
                                        >
                                            {(user && listing.supplierId && user._id === (listing.supplierId._id || listing.supplierId)) ? 'Your Listing' : 'Request to Claim'}
                                        </button>
                                    </div>
                                </Popup>
                            </Marker>
                        )
                    })}
                </MapContainer>
            ) : (
                <div className="w-full h-full bg-gray-50 flex items-center justify-center text-gray-500 flex-col gap-2 min-h-[400px]">
                    <MapPin size={32} className="text-gray-300" />
                    <p>Map view requires location access.</p>
                </div>
            )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-10">
          {listings.map(listing => {
            const isFree = listing.pricingType === 'free';
            const badgeClass = isFree ? 'badge-free' : 'badge-paid';
            const btnClass = isFree ? 'btn-primary' : 'btn-accent';
            const isOwnListing = user && listing.supplierId && user._id === (listing.supplierId._id || listing.supplierId);

            return (
              <div key={listing._id} className="glass-panel rounded-2xl overflow-hidden flex flex-col group glass-panel-hover">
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
                        {listing.distanceKm !== undefined && <span className="text-app-primary font-semibold ml-2">({listing.distanceKm.toFixed(1)} km)</span>}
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
                       className={`w-full py-3 ${btnClass} ${isOwnListing ? 'opacity-50 cursor-not-allowed' : ''}`}
                       onClick={() => !isOwnListing && handleClaim(listing)}
                       disabled={claiming === listing._id || isOwnListing}
                     >
                       {claiming === listing._id ? 'Requesting...' : isOwnListing ? 'Your Listing' : isFree ? 'Request to Claim' : 'Request to Buy'}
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
