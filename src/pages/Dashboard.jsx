import React from 'react';
import { TrendingUp, Package, Users, ShoppingCart } from 'lucide-react';

const Dashboard = () => {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard Overview</h1>
        <p className="text-gray-500 mt-1">Here's what's happening with your supply chain today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-app-card rounded-2xl p-6 shadow-sm border border-gray-100 flex gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-green-100 text-app-primary flex items-center justify-center shrink-0">
            <TrendingUp size={24} />
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-500">Total Revenue</h3>
            <p className="text-2xl font-bold text-gray-900 mt-1">$45,231.89</p>
            <span className="text-xs font-medium text-app-primary mt-1 inline-block">+20.1% from last month</span>
          </div>
        </div>
        
        <div className="bg-app-card rounded-2xl p-6 shadow-sm border border-gray-100 flex gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
            <Package size={24} />
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-500">Active Products</h3>
            <p className="text-2xl font-bold text-gray-900 mt-1">2,345</p>
            <span className="text-xs font-medium text-blue-600 mt-1 inline-block">+12 new this week</span>
          </div>
        </div>

        <div className="bg-app-card rounded-2xl p-6 shadow-sm border border-gray-100 flex gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-orange-100 text-app-accent flex items-center justify-center shrink-0">
            <ShoppingCart size={24} />
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-500">Pending Orders</h3>
            <p className="text-2xl font-bold text-gray-900 mt-1">124</p>
            <span className="text-xs font-medium text-app-accent mt-1 inline-block">Requires attention</span>
          </div>
        </div>

        <div className="bg-app-card rounded-2xl p-6 shadow-sm border border-gray-100 flex gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
            <Users size={24} />
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-500">Total Suppliers</h3>
            <p className="text-2xl font-bold text-gray-900 mt-1">48</p>
            <span className="text-xs font-medium text-purple-600 mt-1 inline-block">+3 new this month</span>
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
                     <th className="pb-4 font-semibold text-gray-500 border-b border-gray-200">Customer</th>
                     <th className="pb-4 font-semibold text-gray-500 border-b border-gray-200">Amount</th>
                     <th className="pb-4 font-semibold text-gray-500 border-b border-gray-200">Status</th>
                     <th className="pb-4 font-semibold text-gray-500 border-b border-gray-200">Date</th>
                  </tr>
               </thead>
               <tbody className="text-sm">
                  <tr className="hover:bg-gray-50 transition-colors group">
                     <td className="py-4 border-b border-gray-100 font-medium text-gray-900">#ORD-7352</td>
                     <td className="py-4 border-b border-gray-100 text-gray-600">Acme Corp</td>
                     <td className="py-4 border-b border-gray-100 text-gray-600 font-medium">$1,250.00</td>
                     <td className="py-4 border-b border-gray-100">
                        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">Delivered</span>
                     </td>
                     <td className="py-4 border-b border-gray-100 text-gray-500">Today, 10:30 AM</td>
                  </tr>
                  <tr className="hover:bg-gray-50 transition-colors group">
                     <td className="py-4 border-b border-gray-100 font-medium text-gray-900">#ORD-7353</td>
                     <td className="py-4 border-b border-gray-100 text-gray-600">Global Foods</td>
                     <td className="py-4 border-b border-gray-100 text-gray-600 font-medium">$890.50</td>
                     <td className="py-4 border-b border-gray-100">
                        <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-semibold">Processing</span>
                     </td>
                     <td className="py-4 border-b border-gray-100 text-gray-500">Today, 09:15 AM</td>
                  </tr>
                  <tr className="hover:bg-gray-50 transition-colors group">
                     <td className="py-4 border-b border-gray-100 font-medium text-gray-900">#ORD-7354</td>
                     <td className="py-4 border-b border-gray-100 text-gray-600">Local Diner</td>
                     <td className="py-4 border-b border-gray-100 text-gray-600 font-medium">$345.00</td>
                     <td className="py-4 border-b border-gray-100">
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">Shipped</span>
                     </td>
                     <td className="py-4 border-b border-gray-100 text-gray-500">Yesterday</td>
                  </tr>
               </tbody>
            </table>
         </div>
      </div>
    </div>
  );
};

export default Dashboard;
