import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ShoppingCart, CheckCircle, Clock, XCircle, ArrowRight, ShieldCheck, X } from 'lucide-react';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  // Verification Modal State
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [verifyOrderId, setVerifyOrderId] = useState(null);
  const [verificationCodeInput, setVerificationCodeInput] = useState('');
  const [verifying, setVerifying] = useState(false);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchOrders = async () => {
    try {
      const url = user.role === 'admin' ? '/orders' : '/orders/myorders';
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
      alert(error.response?.data?.message || 'Failed to update status');
    }
  };

  const handleVerifyPickup = async (e) => {
    e.preventDefault();
    if (!verificationCodeInput || verificationCodeInput.length !== 6) {
      alert("Please enter a valid 6-character code.");
      return;
    }
    setVerifying(true);
    try {
      await api.post(`/orders/${verifyOrderId}/verify`, { verificationCode: verificationCodeInput.toUpperCase() });
      alert('Pickup verified successfully!');
      setVerifyModalOpen(false);
      setVerifyOrderId(null);
      setVerificationCodeInput('');
      fetchOrders();
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || 'Failed to verify pickup');
    } finally {
      setVerifying(false);
    }
  };

  const openVerifyModal = (orderId) => {
    setVerifyOrderId(orderId);
    setVerificationCodeInput('');
    setVerifyModalOpen(true);
  };

  const loadScript = (src) => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async (order) => {
    try {
      const res = await loadScript('https://checkout.razorpay.com/v1/checkout.js');
      if (!res) {
        alert('Razorpay SDK failed to load. Are you online?');
        return;
      }

      // 1. Create Order on backend
      const { data: checkoutData } = await api.post('/payments/create-order', {
        orderId: order._id
      });

      if (checkoutData.id.startsWith('mock_')) {
          alert('Demo Mode: Razorpay Keys Invalid. Simulating successful payment...');
          await api.post('/payments/verify', {
              orderId: order._id,
              razorpay_payment_id: 'mock_pay_' + Date.now(),
              razorpay_order_id: checkoutData.id,
              razorpay_signature: 'mock_signature'
          });
          alert('Payment Successful!');
          fetchOrders();
          return;
      }

      // 2. Configure and open Razorpay UI
      const options = {
        key: checkoutData.keyId,
        amount: checkoutData.amount,
        currency: checkoutData.currency,
        name: 'SurplusBridge',
        description: `Payment for ${order.listingId?.foodType}`,
        order_id: checkoutData.id,
        handler: async function (response) {
          try {
            await api.post('/payments/verify', {
              orderId: order._id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature
            });
            alert('Payment Successful!');
            fetchOrders();
          } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || 'Payment verification failed');
          }
        },
        prefill: {
          name: user?.name,
          email: user?.email
        },
        theme: {
          color: '#132920'
        }
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();

    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || 'Payment initiation failed');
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
        <h1 className="text-3xl font-semibold text-app-text tracking-tight">{user?.role === 'admin' ? 'All System Orders' : 'Order Tracking'}</h1>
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
            {(() => {
              const totalPages = Math.ceil(orders.length / itemsPerPage);
              const paginatedOrders = orders.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
              return paginatedOrders.map((order) => (
                <div key={order._id} className="bg-white border border-app-border rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300">
                <div className="flex justify-between items-start mb-6 pb-4 border-b border-app-border">
                  <div>
                    <h3 className="text-xl font-semibold text-app-text tracking-tight">{order.listingId?.foodType || 'Deleted Listing'}</h3>
                    <p className="text-sm text-app-text-muted mt-1 font-medium tracking-wide">Order ID: #{order._id.substring(order._id.length - 6).toUpperCase()}</p>
                  </div>
                  <div>
                    <span className={`badge ${order.status === 'completed' ? 'badge-free' : order.status === 'rejected' || order.status === 'cancelled' ? 'badge-danger' : order.status === 'ready' ? 'badge-info' : 'badge-paid'} px-4 py-1.5 uppercase`}>{order.status}</span>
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

                {/* Pickup Code UI for Buyers/NGOs */}
                {user?._id === order.buyerId?._id && order.status === 'ready' && order.pickupCode && (
                  <div className="my-6 bg-blue-50 border border-blue-100 rounded-xl p-6 text-center">
                    <p className="text-blue-800 font-medium mb-3">Your order is ready! Show this code to the supplier during pickup:</p>
                    <div className="text-5xl tracking-widest font-bold text-blue-900 bg-white inline-block px-8 py-4 rounded-xl shadow-sm border border-blue-200">
                      {order.pickupCode}
                    </div>
                    <p className="text-sm text-blue-600 mt-4"><ShieldCheck size={16} className="inline mr-1" /> Secure 6-character code</p>
                  </div>
                )}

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
                          <button className="w-full sm:w-auto btn-primary flex items-center gap-2" onClick={() => openVerifyModal(order._id)}>
                            <ShieldCheck size={18} /> Verify Pickup
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))
            })()}
          </div>
        )}
        
        {orders.length > itemsPerPage && (
          <div className="flex justify-between items-center mt-6 pt-6 border-t border-dashed border-app-border">
            <button 
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 text-sm font-medium text-app-text-muted bg-white border border-app-border rounded-lg disabled:opacity-50 hover:bg-gray-50 transition-colors"
            >
              Previous
            </button>
            <span className="text-sm font-mono text-app-text-muted">Page {currentPage} of {Math.ceil(orders.length / itemsPerPage)}</span>
            <button 
              onClick={() => setCurrentPage(p => Math.min(Math.ceil(orders.length / itemsPerPage), p + 1))}
              disabled={currentPage === Math.ceil(orders.length / itemsPerPage)}
              className="px-4 py-2 text-sm font-medium text-app-text-muted bg-white border border-app-border rounded-lg disabled:opacity-50 hover:bg-gray-50 transition-colors"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* Verification Modal */}
      {verifyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h3 className="text-lg font-semibold text-app-text flex items-center gap-2">
                <ShieldCheck size={20} className="text-app-primary" /> Verify Pickup
              </h3>
              <button onClick={() => setVerifyModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleVerifyPickup} className="p-6">
              <p className="text-sm text-gray-500 mb-6 text-center">Ask the buyer for their 6-character pickup code to confirm food rescue.</p>

              <input
                type="text"
                maxLength={6}
                value={verificationCodeInput}
                onChange={(e) => setVerificationCodeInput(e.target.value)}
                placeholder="e.g. A7B29F"
                className="w-full text-center text-4xl tracking-widest font-bold border-2 border-gray-200 rounded-xl p-4 focus:border-app-primary focus:ring-0 outline-none uppercase"
                required
              />

              <div className="mt-8 flex gap-3">
                <button type="button" onClick={() => setVerifyModalOpen(false)} className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-xl transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={verifying || verificationCodeInput.length !== 6} className="flex-1 py-3 bg-app-primary hover:bg-app-primary-dark text-white font-medium rounded-xl transition-colors disabled:opacity-50">
                  {verifying ? 'Verifying...' : 'Verify'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
