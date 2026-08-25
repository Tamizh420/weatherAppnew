import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { TrendingUp, Package, CheckCircle, ShoppingCart } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role === 'admin' || !user) return;

    const fetchData = async () => {
      try {
        const { data: myOrders } = await api.get('/orders/myorders');
        setOrders(myOrders);

        if (user?.role === 'supplier') {
           const { data: myListings } = await api.get('/listings/mylistings');
           setListings(myListings);
        }
      } catch (err) {
        console.error('Failed to fetch dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  if (user?.role === 'admin') {
    return <Navigate to="/admin/dashboard" replace />;
  }

  if (loading) {
    return <div className="p-12 text-center text-[#6b665c] font-mono animate-pulse">Loading real-time stats...</div>;
  }

  const isSupplier = user?.role === 'supplier';
  
  // Calculate Stats
  let moneyAmount = 0;
  let metricTwo = 0;
  let metricThree = 0;
  let metricFour = 0;

  if (isSupplier) {
      moneyAmount = orders.filter(o => o.status === 'completed').reduce((acc, o) => acc + (o.totalAmount || 0), 0);
      metricTwo = listings.filter(l => l.status === 'active').length;
      metricThree = orders.filter(o => o.status === 'requested' || o.status === 'accepted' || o.status === 'ready').length;
      metricFour = orders.filter(o => o.status === 'completed').length;
  } else {
      moneyAmount = orders.filter(o => o.status === 'completed').reduce((acc, o) => acc + (o.totalAmount || 0), 0);
      metricTwo = orders.filter(o => o.status === 'requested' || o.status === 'accepted').length;
      metricThree = orders.filter(o => o.status === 'ready').length;
      metricFour = orders.filter(o => o.status === 'completed').length;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard Overview</h1>
        <p className="text-gray-500 mt-1">Real-time statistics for your {isSupplier ? 'supply' : 'rescue'} operations.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-app-card rounded-2xl p-6 shadow-sm border border-gray-100 flex gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-green-100 text-app-primary flex items-center justify-center shrink-0">
            <TrendingUp size={24} />
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-500">{isSupplier ? 'Total Revenue' : 'Total Spent'}</h3>
            <p className="text-2xl font-bold text-gray-900 mt-1">${moneyAmount.toFixed(2)}</p>
          </div>
        </div>
        
        <div className="bg-app-card rounded-2xl p-6 shadow-sm border border-gray-100 flex gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
            <Package size={24} />
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-500">{isSupplier ? 'Active Listings' : 'Active Requests'}</h3>
            <p className="text-2xl font-bold text-gray-900 mt-1">{metricTwo}</p>
          </div>
        </div>

        <div className="bg-app-card rounded-2xl p-6 shadow-sm border border-gray-100 flex gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-orange-100 text-app-accent flex items-center justify-center shrink-0">
            <ShoppingCart size={24} />
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-500">{isSupplier ? 'Active Orders' : 'Ready for Pickup'}</h3>
            <p className="text-2xl font-bold text-gray-900 mt-1">{metricThree}</p>
          </div>
        </div>

        <div className="bg-app-card rounded-2xl p-6 shadow-sm border border-gray-100 flex gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
            <CheckCircle size={24} />
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-500">{isSupplier ? 'Completed Rescues' : 'Completed Rescues'}</h3>
            <p className="text-2xl font-bold text-gray-900 mt-1">{metricFour}</p>
          </div>
        </div>
      </div>

      <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-sm border border-gray-100 p-6">
         <h2 className="text-xl font-bold text-gray-900 mb-6">Recent Orders</h2>
         <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
               <thead>
                  <tr>
                     <th className="pb-4 font-semibold text-gray-500 border-b border-gray-200">Order ID</th>
                     <th className="pb-4 font-semibold text-gray-500 border-b border-gray-200">Food Item</th>
                     <th className="pb-4 font-semibold text-gray-500 border-b border-gray-200">Amount</th>
                     <th className="pb-4 font-semibold text-gray-500 border-b border-gray-200">Status</th>
                     <th className="pb-4 font-semibold text-gray-500 border-b border-gray-200">Date</th>
                  </tr>
               </thead>
               <tbody className="text-sm">
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="py-8 text-center text-gray-500 font-medium">No recent orders found.</td>
                    </tr>
                  ) : (
                    orders.slice(0, 5).map(order => (
                      <tr key={order._id} className="hover:bg-gray-50 transition-colors group">
                         <td className="py-4 border-b border-gray-100 font-medium text-gray-900 uppercase">#{order._id.slice(-6)}</td>
                         <td className="py-4 border-b border-gray-100 text-gray-600">{order.listingId?.foodType || 'Deleted Listing'}</td>
                         <td className="py-4 border-b border-gray-100 text-gray-600 font-medium">${(order.totalAmount || 0).toFixed(2)}</td>
                         <td className="py-4 border-b border-gray-100">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              order.status === 'completed' ? 'bg-green-100 text-green-700' :
                              order.status === 'ready' ? 'bg-blue-100 text-blue-700' :
                              order.status === 'cancelled' || order.status === 'rejected' ? 'bg-red-100 text-red-700' :
                              'bg-orange-100 text-orange-700'
                            }`}>
                              {order.status}
                            </span>
                         </td>
                         <td className="py-4 border-b border-gray-100 text-gray-500">
                           {new Date(order.createdAt).toLocaleDateString()}
                         </td>
                      </tr>
                    ))
                  )}
               </tbody>
            </table>
         </div>
      </div>
    </div>
  );
};

export default Dashboard;
