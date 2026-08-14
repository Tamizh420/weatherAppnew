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

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const uploadData = new FormData();
    uploadData.append('image', file);
    
    try {
      setLoading(true);
      const { data } = await api.post('/upload', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setFormData(prev => ({ ...prev, imageUrl: data }));
    } catch (error) {
      console.error('Upload error', error);
      alert('Failed to upload image');
    } finally {
      setLoading(false);
    }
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
    <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="glass-panel rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-8 animate-in zoom-in-95 duration-200 shadow-xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-app-text tracking-tight">Post Surplus Food</h2>
          <button onClick={onClose} className="p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-900 rounded-xl transition-all">
            <X size={24} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Food Type / Description</label>
            <input name="foodType" className="input-glass" required value={formData.foodType} onChange={handleChange} placeholder="e.g. 10 trays of mixed sandwiches" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
             <div>
               <label className="block text-sm font-semibold text-gray-700 mb-1">Quantity</label>
               <input name="quantity" className="input-glass" required value={formData.quantity} onChange={handleChange} placeholder="e.g. 50 servings or 10 kg" />
             </div>
             <div>
               <label className="block text-sm font-semibold text-gray-700 mb-1">Image (Upload or URL)</label>
               <input type="file" accept="image/*" onChange={handleImageUpload} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2 mb-2 focus:outline-none focus:ring-1 focus:ring-app-primary transition-all text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-gray-50 file:text-gray-700 hover:file:bg-gray-100 cursor-pointer shadow-sm" />
               <input name="imageUrl" className="input-glass" value={formData.imageUrl} onChange={handleChange} placeholder="Or paste image URL https://..." />
             </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
             <div>
               <label className="block text-sm font-semibold text-gray-700 mb-1">Cooked At</label>
               <input name="cookedAt" type="datetime-local" className="input-glass" required value={formData.cookedAt} onChange={handleChange} />
             </div>
             <div>
               <label className="block text-sm font-semibold text-gray-700 mb-1">Expires At <span className="text-red-500">*</span></label>
               <input name="expiresAt" type="datetime-local" className="input-glass" required value={formData.expiresAt} onChange={handleChange} />
             </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 bg-app-bg p-5 rounded-2xl border border-app-border">
             <div>
               <label className="block text-sm font-semibold text-gray-700 mb-1">Pricing Type</label>
               <select name="pricingType" className="input-glass" value={formData.pricingType} onChange={handleChange}>
                 <option value="free">Free (Donation)</option>
                 <option value="paid">Paid (Discounted)</option>
               </select>
             </div>
             {formData.pricingType === 'paid' && (
               <div>
                 <label className="block text-sm font-semibold text-gray-700 mb-1">Price ($)</label>
                 <input name="price" type="number" min="0" step="0.01" className="input-glass" required value={formData.price} onChange={handleChange} />
               </div>
             )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Pickup Address</label>
            <input name="address" className="input-glass" required value={formData.address} onChange={handleChange} placeholder="123 Main St" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
             <div>
               <label className="block text-sm font-semibold text-gray-700 mb-1">Latitude</label>
               <input name="lat" type="number" step="any" className="input-glass" required value={formData.lat} onChange={handleChange} placeholder="37.7749" />
             </div>
             <div>
               <label className="block text-sm font-semibold text-gray-700 mb-1">Longitude</label>
               <input name="lng" type="number" step="any" className="input-glass" required value={formData.lng} onChange={handleChange} placeholder="-122.4194" />
             </div>
          </div>

          <div className="pt-4 mt-2 border-t border-app-border">
            <button type="submit" className="w-full btn-primary text-lg" disabled={loading}>
              {loading ? 'Posting...' : 'Post Surplus Food'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PostListingModal;
