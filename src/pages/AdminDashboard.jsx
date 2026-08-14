import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Users, ShoppingCart, Package, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await api.get('/admin/stats');
      setStats(data);
    } catch (error) {
      console.error('Error fetching admin stats', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-12 text-center text-[#6b665c] font-mono animate-pulse">Loading platform statistics...</div>;
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-4xl md:text-5xl font-brand text-[#132920] mb-2">Platform Overview</h1>
        <p className="text-lg text-[#6b665c] max-w-2xl leading-relaxed mb-8">
          System-wide statistics for SurplusBridge.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
        {/* Total Users */}
        <div className="bg-[#fffdf8] border border-[#e3dcd1] rounded-2xl p-6 shadow-sm flex items-center gap-6 hover:shadow-md transition-shadow">
          <div className="w-16 h-16 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
            <Users size={32} />
          </div>
          <div>
            <h3 className="text-sm font-mono uppercase tracking-wider text-[#6b665c] font-semibold mb-1">Total Users</h3>
            <p className="text-4xl font-brand font-bold text-[#132920]">{stats?.totalUsers || 0}</p>
          </div>
        </div>

        {/* Total Orders */}
        <div className="bg-[#fffdf8] border border-[#e3dcd1] rounded-2xl p-6 shadow-sm flex items-center gap-6 hover:shadow-md transition-shadow">
          <div className="w-16 h-16 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
            <ShoppingCart size={32} />
          </div>
          <div>
            <h3 className="text-sm font-mono uppercase tracking-wider text-[#6b665c] font-semibold mb-1">Total Orders</h3>
            <p className="text-4xl font-brand font-bold text-[#132920]">{stats?.totalOrders || 0}</p>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="text-2xl font-brand text-[#132920] mb-6">Food Listings Breakdown</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Active Listings */}
          <div className="bg-[#fffdf8] border border-[#e3dcd1] rounded-2xl p-6 shadow-sm flex flex-col hover:shadow-md transition-shadow">
             <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-[#5b7f5e]/10 text-[#3f5e42] flex items-center justify-center">
                  <Package size={20} />
                </div>
                <h3 className="text-sm font-mono uppercase tracking-wider text-[#6b665c] font-semibold">Active / Unsold</h3>
             </div>
             <p className="text-4xl font-brand font-bold text-[#132920]">{stats?.listingStats?.active || 0}</p>
             <div className="mt-4 pt-4 border-t border-dashed border-[#e3dcd1]">
               <span className="inline-flex items-center justify-center -rotate-[3.5deg] border-[1.6px] rounded-[5px] font-mono uppercase tracking-[0.11em] text-[10.5px] font-bold px-3 py-1.5 [filter:url(#stamp-texture)] select-none text-[#3f5e42] bg-[#5b7f5e]/10 border-[#5b7f5e]">AVAILABLE</span>
             </div>
          </div>

          {/* Sold / Claimed */}
          <div className="bg-[#fffdf8] border border-[#e3dcd1] rounded-2xl p-6 shadow-sm flex flex-col hover:shadow-md transition-shadow">
             <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-[#d79c3b]/10 text-[#d79c3b] flex items-center justify-center">
                  <CheckCircle size={20} />
                </div>
                <h3 className="text-sm font-mono uppercase tracking-wider text-[#6b665c] font-semibold">Claimed / Sold</h3>
             </div>
             <p className="text-4xl font-brand font-bold text-[#132920]">{stats?.listingStats?.claimed || 0}</p>
             <div className="mt-4 pt-4 border-t border-dashed border-[#e3dcd1]">
               <span className="inline-flex items-center justify-center -rotate-[3.5deg] border-[1.6px] rounded-[5px] font-mono uppercase tracking-[0.11em] text-[10.5px] font-bold px-3 py-1.5 [filter:url(#stamp-texture)] select-none text-[#d79c3b] bg-[#d79c3b]/10 border-[#d79c3b]">CLAIMED</span>
             </div>
          </div>

          {/* Expired */}
          <div className="bg-[#fffdf8] border border-[#e3dcd1] rounded-2xl p-6 shadow-sm flex flex-col hover:shadow-md transition-shadow">
             <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-[#b8462f]/10 text-[#b8462f] flex items-center justify-center">
                  <AlertTriangle size={20} />
                </div>
                <h3 className="text-sm font-mono uppercase tracking-wider text-[#6b665c] font-semibold">Expired / Unused</h3>
             </div>
             <p className="text-4xl font-brand font-bold text-[#132920]">{stats?.listingStats?.expired || 0}</p>
             <div className="mt-4 pt-4 border-t border-dashed border-[#e3dcd1]">
               <span className="inline-flex items-center justify-center -rotate-[3.5deg] border-[1.6px] rounded-[5px] font-mono uppercase tracking-[0.11em] text-[10.5px] font-bold px-3 py-1.5 [filter:url(#stamp-texture)] select-none text-[#b8462f] bg-[#b8462f]/10 border-[#b8462f]">EXPIRED</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
