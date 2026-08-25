import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { MapPin, Package, Clock, Calendar, ArrowLeft, Image as ImageIcon } from 'lucide-react';

const ListingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchListing();
  }, [id]);

  const fetchListing = async () => {
    try {
      const { data } = await api.get(`/listings/${id}`);
      setListing(data);
    } catch (error) {
      console.error('Error fetching listing details', error);
      alert('Listing not found');
      navigate('/mylistings');
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (isoString) => {
    return new Date(isoString).toLocaleDateString('en-GB', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  if (loading) {
    return <div className="p-12 text-center text-[#6b665c] font-mono animate-pulse">Loading listing details...</div>;
  }

  if (!listing) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300">
      <button 
        onClick={() => navigate(-1)} 
        className="flex items-center gap-2 text-[#6b665c] hover:text-[#132920] font-medium transition-colors"
      >
        <ArrowLeft size={20} /> Back
      </button>

      <div>
        <h1 className="text-4xl md:text-5xl font-brand text-[#132920] mb-2">{listing.foodType}</h1>
        <div className="flex items-center gap-3 mt-4">
          <span className={`inline-flex items-center justify-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${listing.pricingType === 'free' ? 'bg-[#5b7f5e]/10 text-[#5b7f5e]' : 'bg-[#c1571f]/10 text-[#c1571f]'}`}>
            {listing.pricingType === 'free' ? 'Donation' : `$${listing.price.toFixed(2)}`}
          </span>
          <span className="inline-flex items-center justify-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-gray-100 text-gray-600">
            {listing.status}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="bg-[#fffdf8] border border-[#e3dcd1] rounded-2xl p-6 shadow-sm">
            <h3 className="text-sm font-mono uppercase tracking-wider text-[#a39e93] font-semibold mb-6 flex items-center gap-2">
              <Package size={18} /> Food Details
            </h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-4 border-b border-dashed border-[#e3dcd1]">
                <span className="text-[#6b665c] font-medium">Quantity Available</span>
                <span className="font-semibold text-[#132920]">{listing.quantity}</span>
              </div>
              <div className="flex justify-between items-center pb-4 border-b border-dashed border-[#e3dcd1]">
                <span className="text-[#6b665c] font-medium">Pricing Model</span>
                <span className="font-semibold text-[#132920] capitalize">{listing.pricingType}</span>
              </div>
              <div className="flex justify-between items-center pb-4 border-b border-dashed border-[#e3dcd1]">
                <span className="text-[#6b665c] font-medium">Prepared On</span>
                <span className="font-semibold text-[#132920]">{new Date(listing.cookedAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          <div className="bg-[#fffdf8] border border-[#e3dcd1] rounded-2xl p-6 shadow-sm">
            <h3 className="text-sm font-mono uppercase tracking-wider text-[#a39e93] font-semibold mb-6 flex items-center gap-2">
              <Clock size={18} /> Timeline
            </h3>
            
            <div className="space-y-4 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-300 before:to-transparent">
              <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-green-100 text-green-600 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm relative z-10">
                  <Calendar size={18} />
                </div>
                <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl bg-white border border-[#e3dcd1] shadow-sm">
                  <div className="font-bold text-[#132920] text-sm">Created At</div>
                  <div className="text-xs text-[#6b665c] mt-1">{formatDateTime(listing.createdAt)}</div>
                </div>
              </div>
              
              <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-red-100 text-red-600 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm relative z-10">
                  <Clock size={18} />
                </div>
                <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl bg-white border border-[#e3dcd1] shadow-sm">
                  <div className="font-bold text-[#b8462f] text-sm">Expires At</div>
                  <div className="text-xs text-[#6b665c] mt-1">{formatDateTime(listing.expiresAt)}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-[#fffdf8] border border-[#e3dcd1] rounded-2xl p-6 shadow-sm h-full flex flex-col">
            <h3 className="text-sm font-mono uppercase tracking-wider text-[#a39e93] font-semibold mb-6 flex items-center gap-2">
              <MapPin size={18} /> Pickup Location
            </h3>
            
            <div className="flex-1 rounded-xl bg-gray-100 overflow-hidden relative border border-[#e3dcd1] min-h-[200px] flex items-center justify-center">
              {/* Dummy Map Visual */}
              <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#132920 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
              <div className="relative z-10 flex flex-col items-center">
                <MapPin size={48} className="text-[#b8462f] drop-shadow-md mb-2" />
                <span className="font-mono text-sm font-semibold text-[#132920] bg-white px-3 py-1 rounded-full shadow-sm border border-[#e3dcd1]">
                  Coordinates: {listing.pickupLocation?.location?.coordinates[1]?.toFixed(4)}, {listing.pickupLocation?.location?.coordinates[0]?.toFixed(4)}
                </span>
              </div>
            </div>
            
            <div className="mt-6 p-4 bg-white rounded-xl border border-[#e3dcd1]">
              <p className="font-medium text-[#2b2b2b]">{listing.pickupLocation?.address || 'No address provided'}</p>
            </div>
          </div>
        </div>
      </div>
      
      {listing.images && listing.images.length > 0 && (
        <div className="bg-[#fffdf8] border border-[#e3dcd1] rounded-2xl p-6 shadow-sm">
          <h3 className="text-sm font-mono uppercase tracking-wider text-[#a39e93] font-semibold mb-6 flex items-center gap-2">
            <ImageIcon size={18} /> Reference Images
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {listing.images.map((img, idx) => (
              <div key={idx} className="aspect-square rounded-xl overflow-hidden border border-[#e3dcd1] bg-gray-100">
                <img src={img} alt={`Listing image ${idx + 1}`} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ListingDetails;
