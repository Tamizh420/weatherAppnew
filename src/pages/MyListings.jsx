import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Link } from 'react-router-dom';
import { Plus, Package, Edit, Trash2, Eye } from 'lucide-react';
import PostListingModal from '../components/PostListingModal';

const MyListings = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deletingIds, setDeletingIds] = useState(new Set());

  const [timeState, setTimeState] = useState(Date.now());
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  useEffect(() => {
    fetchListings();
    const interval = setInterval(() => setTimeState(Date.now()), 60000);
    return () => clearInterval(interval);
  }, []);

  const fetchListings = async () => {
    try {
      const { data } = await api.get('/listings/mylistings');
      if (Array.isArray(data)) setListings(data);
    } catch (error) {
      console.error('Error fetching listings', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this listing?')) {
      setDeletingIds(prev => new Set(prev).add(id));
      
      try {
        await api.delete(`/listings/${id}`);
        setTimeout(() => {
          fetchListings();
          setDeletingIds(prev => {
            const next = new Set(prev);
            next.delete(id);
            return next;
          });
        }, 400); // wait for animation
      } catch (error) {
        console.error('Error deleting listing', error);
        setDeletingIds(prev => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
      }
    }
  };

  const formatDateTime = (isoString) => {
    const d = new Date(isoString);
    const day = d.getDate().toString().padStart(2, '0');
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const year = d.getFullYear();
    const hours = d.getHours().toString().padStart(2, '0');
    const mins = d.getMinutes().toString().padStart(2, '0');
    return (
      <>
        {day}/{month}/{year},<br/>{hours}:{mins}
      </>
    );
  };

  const getRelativeTime = (isoString) => {
    const target = new Date(isoString).getTime();
    const diff = target - timeState;
    const isExpired = diff <= 0;
    const absDiff = Math.abs(diff);

    const hours = Math.floor(absDiff / (1000 * 60 * 60));
    const mins = Math.floor((absDiff % (1000 * 60 * 60)) / (1000 * 60));

    let text = '';
    if (hours > 0) text += `${hours}h `;
    text += `${mins}m`;

    return {
      text: isExpired ? `Expired ${text} ago` : `Expires in ${text}`,
      isUrgent: isExpired || diff < (2 * 60 * 60 * 1000)
    };
  };

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-4xl md:text-5xl font-brand text-[#132920] mb-2">My Surplus Listings</h1>
      <p className="text-lg text-[#6b665c] max-w-2xl leading-relaxed mb-8">
        Every batch you post gets its own docket ticket — track claims and freshness at a glance.
      </p>

      <button 
        className="bg-[#c1571f] hover:bg-[#a64919] text-white px-6 py-3 rounded-xl flex items-center gap-2 font-semibold transition-all shadow-[0_3px_0_#a64919] active:shadow-[0_1px_0_#a64919] active:translate-y-[2px]"
        onClick={() => setIsModalOpen(true)}
      >
        <Plus size={20} strokeWidth={2.5} /> Post Surplus Food
      </button>

      <div className="flex gap-6 mt-8 mb-6 text-sm font-medium text-[#6b665c]">
        <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-[#5b7f5e]"></span> Available</div>
        <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-[#d79c3b]"></span> Claimed</div>
        <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-[#b8462f]"></span> Expiring / expired</div>
      </div>

      <PostListingModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchListings} 
      />

      <div className="mt-2 bg-[#fffdf8] border border-[#e3dcd1] rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.03),0_1px_3px_rgba(0,0,0,0.05)] overflow-hidden">
        <div className="hidden md:grid grid-cols-[2.1fr_1fr_1fr_1.3fr_1.5fr_0.7fr] px-8 pt-6 pb-4 font-mono text-[11px] uppercase tracking-wider text-[#6b665c] font-semibold border-b border-dashed border-[#e3dcd1] relative after:content-[''] after:absolute after:-bottom-2 after:-right-2 after:w-4 after:h-4 after:bg-[#f6f1e6] after:rounded-full after:border-l after:border-b after:border-[#e3dcd1] after:rotate-45 before:content-[''] before:absolute before:-bottom-2 before:-left-2 before:w-4 before:h-4 before:bg-[#f6f1e6] before:rounded-full before:border-r before:border-t before:border-[#e3dcd1] before:rotate-45">
          <div>Food</div>
          <div>Quantity</div>
          <div>Pricing</div>
          <div>Status</div>
          <div>Expires At</div>
          <div className="text-right">Actions</div>
        </div>

        <div className="flex flex-col">
          {loading ? (
            <div className="p-12 text-center text-[#6b665c] font-mono animate-pulse">Loading dockets...</div>
          ) : listings.length === 0 ? (
            <div className="p-12 text-center text-[#6b665c] font-mono flex flex-col items-center gap-4">
              <Package size={48} className="text-gray-300" />
              <span>No active dockets found.</span>
            </div>
          ) : (
            (() => {
              const totalPages = Math.ceil(listings.length / itemsPerPage);
              const paginatedListings = listings.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
              return paginatedListings.map((listing) => {
                const relTime = getRelativeTime(listing.expiresAt);
              
              let stampColors = 'text-[#3f5e42] bg-[#5b7f5e]/10 border-[#5b7f5e]';
              let statusText = listing.status;
              
              if (relTime.isUrgent && listing.status !== 'claimed' && listing.status !== 'completed') {
                stampColors = 'text-[#b8462f] bg-[#b8462f]/10 border-[#b8462f]';
                statusText = 'EXPIRING';
              } else if (listing.status === 'claimed' || listing.status === 'completed' || listing.status === 'accepted' || listing.status === 'ready') {
                stampColors = 'text-[#d79c3b] bg-[#d79c3b]/10 border-[#d79c3b]';
                statusText = 'CLAIMED';
              }

              const isDeleting = deletingIds.has(listing._id);

              return (
                <div 
                  key={listing._id} 
                  className={`group relative transition-all duration-300 origin-top flex flex-col md:grid md:grid-cols-[2.1fr_1fr_1fr_1.3fr_1.5fr_0.7fr] px-5 md:px-8 py-5 md:py-6 items-start md:items-center bg-[#fffdf8] md:bg-transparent border border-[#e3dcd1] md:border-0 rounded-xl md:rounded-none mb-4 md:mb-0 gap-4 md:gap-0 [&:not(:last-child)]:md:border-b [&:not(:last-child)]:border-dashed [&:not(:last-child)]:border-[#e3dcd1] [&:not(:last-child)]:md:before:content-[''] [&:not(:last-child)]:md:before:absolute [&:not(:last-child)]:md:before:-bottom-2 [&:not(:last-child)]:md:before:-left-2 [&:not(:last-child)]:md:before:w-4 [&:not(:last-child)]:md:before:h-4 [&:not(:last-child)]:md:before:bg-[#f6f1e6] [&:not(:last-child)]:md:before:rounded-full [&:not(:last-child)]:md:before:border-r [&:not(:last-child)]:md:before:border-t [&:not(:last-child)]:md:before:border-[#e3dcd1] [&:not(:last-child)]:md:before:rotate-45 [&:not(:last-child)]:md:after:content-[''] [&:not(:last-child)]:md:after:absolute [&:not(:last-child)]:md:after:-bottom-2 [&:not(:last-child)]:md:after:-right-2 [&:not(:last-child)]:md:after:w-4 [&:not(:last-child)]:md:after:h-4 [&:not(:last-child)]:md:after:bg-[#f6f1e6] [&:not(:last-child)]:md:after:rounded-full [&:not(:last-child)]:md:after:border-l [&:not(:last-child)]:md:after:border-b [&:not(:last-child)]:md:after:border-[#e3dcd1] [&:not(:last-child)]:md:after:rotate-45 ${isDeleting ? 'opacity-0 scale-[0.97] max-h-0 py-0 mb-0 border-0 overflow-hidden' : ''}`}
                >
                  <div className="flex flex-col gap-1 md:gap-0 w-full md:w-auto border-b border-dashed border-[#e3dcd1] md:border-b-0 pb-3 md:pb-0">
                    <span className="font-brand text-lg font-semibold text-[#132920]">{listing.foodType}</span>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#6b665c]">{listing.pricingType === 'free' ? 'Donation' : 'Discounted'} surplus</span>
                  </div>
                  
                  <div className="font-mono text-[13px] text-[#2b2b2b] flex w-full md:w-auto justify-between md:justify-start items-center">
                    <span className="md:hidden text-[11px] uppercase text-[#a39e93] font-semibold tracking-wider">Quantity</span>
                    <span>{listing.quantity}</span>
                  </div>
                  
                  <div className={`font-mono text-[13px] font-semibold flex w-full md:w-auto justify-between md:justify-start items-center ${listing.pricingType === 'free' ? 'text-[#5b7f5e]' : 'text-[#c1571f]'}`}>
                    <span className="md:hidden text-[11px] uppercase text-[#a39e93] font-semibold tracking-wider">Pricing</span>
                    <span>{listing.pricingType === 'free' ? 'FREE' : `$${listing.price.toFixed(2)}`}</span>
                  </div>
                  
                  <div className="flex w-full md:w-auto justify-between md:justify-start items-center mt-2 md:mt-0">
                    <span className="md:hidden text-[11px] uppercase text-[#a39e93] font-semibold tracking-wider">Status</span>
                    <span className={`inline-flex items-center justify-center -rotate-[3.5deg] border-[1.6px] rounded-[5px] font-mono uppercase tracking-[0.11em] text-[11px] font-extrabold px-3 py-1.5 select-none ${stampColors}`}>{statusText}</span>
                  </div>
                  
                  <div className="flex flex-col items-end md:items-start font-mono mt-1 md:mt-0 pt-2 md:pt-0 w-full md:w-auto">
                    <div className="flex w-full md:w-auto justify-between md:justify-start items-center">
                       <span className="md:hidden text-[11px] uppercase text-[#a39e93] font-semibold tracking-wider">Expires At</span>
                       <span className="text-[13px] text-[#2b2b2b] text-right md:text-left">{formatDateTime(listing.expiresAt)}</span>
                    </div>
                    <span className={`text-[11px] mt-1 font-sans text-right md:text-left w-full md:w-auto ${relTime.isUrgent ? 'text-[#b8462f] font-semibold' : 'text-[#6b665c]'}`}>
                      {relTime.text}
                    </span>
                  </div>
                  
                  <div className="absolute top-4 right-4 md:static md:text-right w-full md:w-auto mt-2 md:mt-0 pt-3 md:pt-0 border-t border-dashed border-[#e3dcd1] md:border-t-0 flex justify-end gap-2">
                     <Link 
                       to={`/listings/${listing._id}`}
                       className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" 
                       title="View Details"
                     >
                       <Eye size={20} />
                     </Link>
                     <button 
                       className="p-2 text-gray-400 hover:text-[#b8462f] hover:bg-red-50 rounded-lg transition-colors" 
                       onClick={() => handleDelete(listing._id)}
                       title="Delete Ticket"
                     >
                       <Trash2 size={20} />
                     </button>
                  </div>
                </div>
              );
            })
            })()
          )}
        </div>
        {listings.length > itemsPerPage && (
          <div className="flex justify-between items-center px-8 py-4 border-t border-dashed border-[#e3dcd1] bg-white/50">
            <button 
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 text-sm font-medium text-[#6b665c] bg-white border border-[#e3dcd1] rounded-lg disabled:opacity-50 hover:bg-gray-50 transition-colors"
            >
              Previous
            </button>
            <span className="text-sm font-mono text-[#6b665c]">Page {currentPage} of {Math.ceil(listings.length / itemsPerPage)}</span>
            <button 
              onClick={() => setCurrentPage(p => Math.min(Math.ceil(listings.length / itemsPerPage), p + 1))}
              disabled={currentPage === Math.ceil(listings.length / itemsPerPage)}
              className="px-4 py-2 text-sm font-medium text-[#6b665c] bg-white border border-[#e3dcd1] rounded-lg disabled:opacity-50 hover:bg-gray-50 transition-colors"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyListings;
