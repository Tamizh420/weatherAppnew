import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Plus, Package, Edit, Trash2 } from 'lucide-react';
import PostListingModal from '../components/PostListingModal';
import './Dashboard.css';

const MyListings = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    try {
      // suppliers and admins can see their own listings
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
      try {
        await api.delete(`/listings/${id}`);
        fetchListings();
      } catch (error) {
        console.error('Error deleting listing', error);
      }
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>My Surplus Listings</h1>
          <p className="text-muted">Manage the surplus food you have posted.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={18} /> Post Surplus Food
        </button>
      </div>

      <PostListingModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchListings} 
      />

      <div className="recent-activity glass-panel mt-4">
        {loading ? (
          <div className="flex-center" style={{ padding: '2rem' }}>Loading...</div>
        ) : listings.length === 0 ? (
          <div className="flex-center" style={{ padding: '2rem', flexDirection: 'column', gap: '1rem' }}>
             <Package size={48} color="var(--text-secondary)" />
             <p className="text-muted">You haven't posted any surplus food yet.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Food</th>
                  <th>Quantity</th>
                  <th>Pricing</th>
                  <th>Status</th>
                  <th>Expires At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {listings.map((listing) => (
                  <tr key={listing._id}>
                    <td style={{ fontWeight: 500 }}>{listing.foodType}</td>
                    <td>{listing.quantity}</td>
                    <td>
                       <span style={{ 
                         color: listing.pricingType === 'free' ? 'var(--accent-color)' : '#f59e0b',
                         fontWeight: 600
                       }}>
                          {listing.pricingType === 'free' ? 'FREE' : `$${listing.price.toFixed(2)}`}
                       </span>
                    </td>
                    <td>
                      <span className={`badge ${
                         listing.status === 'active' ? 'badge-success' : 
                         listing.status === 'expired' ? 'badge-danger' : 'badge-info'
                      }`}>
                        {listing.status}
                      </span>
                    </td>
                    <td>{new Date(listing.expiresAt).toLocaleString()}</td>
                    <td>
                       <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button className="btn btn-glass" style={{ padding: '0.25rem 0.5rem', color: 'var(--danger)' }} onClick={() => handleDelete(listing._id)}>
                            <Trash2 size={16} />
                          </button>
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyListings;
