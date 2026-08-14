import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ShoppingCart, CheckCircle, Clock, XCircle, ArrowRight } from 'lucide-react';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchOrders = async () => {
    try {
      const url = user.role === 'ADMIN' ? '/orders' : '/orders/myorders';
      const { data } = await api.get(url);
      if (Array.isArray(data)) setOrders(data);
    } catch (error) {
      console.error('Error fetching orders', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status: newStatus });
      fetchOrders();
    } catch (error) {
      alert('Failed to update status');
    }
  };

  const handlePayment = async (order) => {
    try {
      alert('Redirecting to secure payment gateway...');
      // 1. Create Stub Checkout
      const { data: checkoutData } = await api.post('/payments/checkout', {
        orderId: order._id,
        amount: order.listingId?.price || 0,
        method: 'stripe'
      });
      
      // 2. Automatically simulate a successful payment verification for demo purposes
      await api.post('/payments/verify', {
        paymentId: checkoutData.paymentId,
        success: true
      });
      
      alert('Payment Successful!');
      fetchOrders(); // refresh UI to show 'paid' status
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || 'Payment failed');
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-700';
      case 'ready': return 'bg-blue-100 text-blue-700';
      case 'accepted': return 'bg-orange-100 text-orange-700';
      case 'rejected':
      case 'cancelled': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700'; // requested
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-app-text tracking-tight">{user?.role === 'ADMIN' ? 'All System Orders' : 'Order Tracking'}</h1>
        <p className="text-app-text-muted mt-2">Track the status of your surplus food requests.</p>
      </div>

      <div className="glass-panel p-6 mt-6 rounded-2xl">
        {loading ? (
          <div className="flex items-center justify-center py-24 text-app-text-muted text-lg font-medium animate-pulse">Loading orders...</div>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-app-text-muted gap-4 glass-panel rounded-2xl bg-gray-50">
             <ShoppingCart size={48} className="text-gray-300" />
             <p className="text-lg font-medium">No requests found.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {orders.map((order) => (
              <div key={order._id} className="bg-white border border-app-border rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300">
                <div className="flex justify-between items-start mb-6 pb-4 border-b border-app-border">
                  <div>
                    <h3 className="text-xl font-semibold text-app-text tracking-tight">{order.listingId?.foodType || 'Deleted Listing'}</h3>
                    <p className="text-sm text-app-text-muted mt-1 font-medium tracking-wide">Order ID: #{order._id.substring(order._id.length - 6).toUpperCase()}</p>
                  </div>
                  <div>
                    <span className={`badge ${order.status === 'completed' ? 'badge-free' : order.status === 'rejected' || order.status === 'cancelled' ? 'badge-danger' : order.status === 'ready' ? 'badge-info' : 'badge-paid'} px-4 py-1.5`}>{order.status}</span>
                  </div>
                </div>

                {/* Timeline UI */}
                <div className="flex justify-between items-center my-8 relative z-0 px-2 md:px-6">
                   {/* Background Line */}
                   <div className="absolute top-1/2 left-4 right-4 md:left-8 md:right-8 h-[2px] bg-gray-100 -z-10 -translate-y-1/2 rounded-full"></div>
                   
                   {/* Timeline Steps */}
                   {['requested', 'accepted', 'ready', 'completed'].map((step, idx, arr) => {
                      const isActive = arr.indexOf(order.status) >= idx || order.status === 'completed';
                      const isRejected = order.status === 'rejected' || order.status === 'cancelled';
                      
                      let colorClass = 'text-gray-400 bg-white border-gray-200';
                      if (isRejected && step === order.status) {
                        colorClass = 'text-white bg-red-500 border-red-500';
                      } else if (isActive) {
                        colorClass = 'text-white bg-app-primary border-app-primary shadow-sm';
                      }
                      
                      return (
                        <div key={step} className="relative z-10 flex flex-col items-center gap-3">
                           <div className={`w-8 h-8 rounded-full flex items-center justify-center border-[3px] transition-all duration-300 ${colorClass}`}>
                             {isRejected && step === order.status ? <XCircle size={16} /> : <CheckCircle size={16} className={isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-50 transition-all'} />}
                           </div>
                           <span className={`text-xs tracking-wide uppercase ${isActive ? 'font-bold text-app-text' : 'font-medium text-app-text-muted'}`}>{step}</span>
                        </div>
                      )
                   })}
                </div>

                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mt-8 pt-6 border-t border-app-border gap-6">
                   <div className="text-sm text-app-text-muted space-y-1 bg-gray-50 p-4 rounded-xl border border-gray-100 w-full sm:w-auto">
                     <p><span className="font-medium text-gray-500 mr-2">Buyer:</span> <span className="text-app-text font-medium">{order.buyerId?.name || 'Unknown'}</span></p>
                     <p><span className="font-medium text-gray-500 mr-2">Supplier:</span> <span className="text-app-text font-medium">{order.supplierId?.name || 'Unknown'}</span></p>
                     {order.paymentStatus !== 'not_applicable' && (
                       <p><span className="font-medium text-gray-500 mr-2">Payment:</span> <span className={`font-semibold ${order.paymentStatus === 'paid' ? 'text-emerald-600' : 'text-amber-600'}`}>{order.paymentStatus.toUpperCase()}</span></p>
                     )}
                   </div>
                   
                   <div className="flex flex-wrap gap-3 w-full sm:w-auto">
                      {/* Buyer Action Buttons */}
                      {user?._id === order.buyerId?._id && order.paymentStatus === 'pending' && order.status !== 'cancelled' && order.status !== 'rejected' && (
                          <button className="w-full sm:w-auto btn-primary" onClick={() => handlePayment(order)}>
                            Pay ${order.listingId?.price?.toFixed(2)} Now
                          </button>
                      )}

                      {/* Supplier Action Buttons */}
                      {user?.role === 'supplier' && order.status !== 'completed' && order.status !== 'rejected' && order.status !== 'cancelled' && (
                        <>
                          {order.status === 'requested' && (
                            <>
                              <button className="flex-1 sm:flex-none btn-primary" onClick={() => handleUpdateStatus(order._id, 'accepted')}>Accept</button>
                              <button className="flex-1 sm:flex-none btn-danger" onClick={() => handleUpdateStatus(order._id, 'rejected')}>Reject</button>
                            </>
                          )}
                          {order.status === 'accepted' && (
                            <button className="w-full sm:w-auto btn-accent" onClick={() => handleUpdateStatus(order._id, 'ready')}>Mark Ready</button>
                          )}
                          {order.status === 'ready' && (
                            <button className="w-full sm:w-auto btn-primary" onClick={() => handleUpdateStatus(order._id, 'completed')}>Complete Order</button>
                          )}
                        </>
                      )}
                   </div>
                 </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
