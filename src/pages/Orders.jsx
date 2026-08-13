import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ShoppingCart, CheckCircle, Clock, XCircle, ArrowRight } from 'lucide-react';
import './Dashboard.css'; 

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchOrders();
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

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed': return 'badge-success';
      case 'ready': return 'badge-info';
      case 'accepted': return 'badge-warning';
      case 'rejected':
      case 'cancelled': return 'badge-danger';
      default: return 'badge-glass'; // requested
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>{user?.role === 'ADMIN' ? 'All System Orders' : 'Order Tracking'}</h1>
        <p className="text-muted">Track the status of your surplus food requests.</p>
      </div>

      <div className="recent-activity glass-panel mt-4">
        {loading ? (
          <div className="flex-center" style={{ padding: '2rem' }}>Loading orders...</div>
        ) : orders.length === 0 ? (
          <div className="flex-center" style={{ padding: '2rem', flexDirection: 'column', gap: '1rem' }}>
             <ShoppingCart size={48} color="var(--text-secondary)" />
             <p className="text-muted">No requests found.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {orders.map((order) => (
              <div key={order._id} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--glass-border)', borderRadius: '12px', padding: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <div>
                    <h3 style={{ margin: 0 }}>{order.listingId?.foodType || 'Deleted Listing'}</h3>
                    <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Order ID: #{order._id.substring(order._id.length - 6).toUpperCase()}</p>
                  </div>
                  <div>
                    <span className={`badge ${getStatusBadge(order.status)}`}>{order.status}</span>
                  </div>
                </div>

                {/* Timeline UI */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '2rem 0', position: 'relative' }}>
                   {/* Background Line */}
                   <div style={{ position: 'absolute', top: '50%', left: '0', right: '0', height: '2px', background: 'rgba(255,255,255,0.1)', zIndex: 1, transform: 'translateY(-50%)' }}></div>
                   
                   {/* Timeline Steps */}
                   {['requested', 'accepted', 'ready', 'completed'].map((step, idx, arr) => {
                      const isActive = arr.indexOf(order.status) >= idx || order.status === 'completed';
                      const isRejected = order.status === 'rejected' || order.status === 'cancelled';
                      const color = isRejected && step === order.status ? 'var(--danger)' : isActive ? 'var(--accent-color)' : 'var(--text-secondary)';
                      
                      return (
                        <div key={step} style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', background: 'var(--bg-primary)', padding: '0 0.5rem' }}>
                           <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '4px solid var(--bg-primary)' }}>
                             {isRejected && step === order.status ? <XCircle size={14} color="#fff" /> : <CheckCircle size={14} color={isActive ? '#fff' : 'transparent'} />}
                           </div>
                           <span style={{ fontSize: '0.75rem', color, textTransform: 'capitalize', fontWeight: isActive ? 600 : 400 }}>{step}</span>
                        </div>
                      )
                   })}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                   <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                     <p>Buyer: {order.buyerId?.name || 'Unknown'}</p>
                     <p>Supplier: {order.supplierId?.name || 'Unknown'}</p>
                     {order.paymentStatus !== 'not_applicable' && (
                       <p>Payment: <span style={{ color: order.paymentStatus === 'paid' ? 'var(--accent-color)' : 'var(--warning)' }}>{order.paymentStatus}</span></p>
                     )}
                   </div>
                   
                   {/* Supplier Action Buttons */}
                   {user?.role === 'supplier' && order.status !== 'completed' && order.status !== 'rejected' && order.status !== 'cancelled' && (
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                         {order.status === 'requested' && (
                           <>
                             <button className="btn btn-primary" onClick={() => handleUpdateStatus(order._id, 'accepted')}>Accept</button>
                             <button className="btn btn-glass" style={{ color: 'var(--danger)' }} onClick={() => handleUpdateStatus(order._id, 'rejected')}>Reject</button>
                           </>
                         )}
                         {order.status === 'accepted' && (
                           <button className="btn btn-primary" onClick={() => handleUpdateStatus(order._id, 'ready')}>Mark Ready</button>
                         )}
                         {order.status === 'ready' && (
                           <button className="btn btn-primary" onClick={() => handleUpdateStatus(order._id, 'completed')}>Mark Completed</button>
                         )}
                      </div>
                   )}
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
