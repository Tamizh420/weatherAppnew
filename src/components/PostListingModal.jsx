import React, { useState } from 'react';
import { X } from 'lucide-react';
import api from '../services/api';

const PostListingModal = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    foodType: '',
    quantity: '',
    cookedAt: '',
    expiresAt: '',
    pricingType: 'free',
    price: 0,
    imageUrl: '',
    lat: '',
    lng: '',
    address: ''
  });
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        foodType: formData.foodType,
        quantity: formData.quantity,
        cookedAt: new Date(formData.cookedAt).toISOString(),
        expiresAt: new Date(formData.expiresAt).toISOString(),
        pricingType: formData.pricingType,
        price: formData.pricingType === 'paid' ? Number(formData.price) : 0,
        images: formData.imageUrl ? [formData.imageUrl] : [],
        pickupLocation: {
          lat: Number(formData.lat),
          lng: Number(formData.lng),
          address: formData.address
        }
      };

      await api.post('/listings', payload);
      onSuccess();
      onClose();
    } catch (error) {
      console.error(error);
      alert('Failed to create listing');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" style={overlayStyle}>
      <div className="glass-panel modal-content" style={contentStyle}>
        <div style={headerStyle}>
          <h2>Post Surplus Food</h2>
          <button onClick={onClose} className="btn btn-glass" style={{ padding: '0.25rem' }}>
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          
          <div className="form-group">
            <label>Food Type / Description</label>
            <input name="foodType" className="input-glass" required value={formData.foodType} onChange={handleChange} placeholder="e.g. 10 trays of mixed sandwiches" />
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
             <div className="form-group" style={{ flex: 1 }}>
               <label>Quantity</label>
               <input name="quantity" className="input-glass" required value={formData.quantity} onChange={handleChange} placeholder="e.g. 50 servings or 10 kg" />
             </div>
             <div className="form-group" style={{ flex: 1 }}>
               <label>Image URL (Optional)</label>
               <input name="imageUrl" className="input-glass" value={formData.imageUrl} onChange={handleChange} placeholder="https://..." />
             </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
             <div className="form-group" style={{ flex: 1 }}>
               <label>Cooked At</label>
               <input name="cookedAt" type="datetime-local" className="input-glass" required value={formData.cookedAt} onChange={handleChange} />
             </div>
             <div className="form-group" style={{ flex: 1 }}>
               <label>Expires At (Crucial!)</label>
               <input name="expiresAt" type="datetime-local" className="input-glass" required value={formData.expiresAt} onChange={handleChange} />
             </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
             <div className="form-group" style={{ flex: 1 }}>
               <label>Pricing Type</label>
               <select name="pricingType" className="input-glass" value={formData.pricingType} onChange={handleChange}>
                 <option value="free">Free (Donation)</option>
                 <option value="paid">Paid (Discounted)</option>
               </select>
             </div>
             {formData.pricingType === 'paid' && (
               <div className="form-group" style={{ flex: 1 }}>
                 <label>Price ($)</label>
                 <input name="price" type="number" min="0" step="0.01" className="input-glass" required value={formData.price} onChange={handleChange} />
               </div>
             )}
          </div>

          <div className="form-group">
            <label>Pickup Address</label>
            <input name="address" className="input-glass" required value={formData.address} onChange={handleChange} placeholder="123 Main St" />
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
             <div className="form-group" style={{ flex: 1 }}>
               <label>Latitude</label>
               <input name="lat" type="number" step="any" className="input-glass" required value={formData.lat} onChange={handleChange} placeholder="37.7749" />
             </div>
             <div className="form-group" style={{ flex: 1 }}>
               <label>Longitude</label>
               <input name="lng" type="number" step="any" className="input-glass" required value={formData.lng} onChange={handleChange} placeholder="-122.4194" />
             </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: '1rem' }}>
            {loading ? 'Posting...' : 'Post Surplus Food'}
          </button>
        </form>
      </div>
    </div>
  );
};

const overlayStyle = {
  position: 'fixed',
  top: 0, left: 0, right: 0, bottom: 0,
  backgroundColor: 'rgba(15, 23, 42, 0.8)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 1000,
  backdropFilter: 'blur(4px)'
};

const contentStyle = {
  width: '100%',
  maxWidth: '600px',
  maxHeight: '90vh',
  overflowY: 'auto',
  padding: '2rem'
};

const headerStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '1.5rem'
};

export default PostListingModal;
