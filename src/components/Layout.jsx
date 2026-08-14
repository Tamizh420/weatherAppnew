import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Package, ShoppingCart, Users, Truck, LogOut, Search, Shield } from 'lucide-react';

const Layout = () => {
  const { user, logout } = useAuth();

  return (
    <div className="flex h-screen bg-[#f6f1e6] text-[#2b2b2b] font-sans relative overflow-hidden">
      
      {/* SVG Filter for Rubber Stamp Texture */}
      <svg style={{ position: 'absolute', width: 0, height: 0 }} aria-hidden="true">
        <filter id="stamp-texture" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves="3" result="noise" />
          <feColorMatrix type="matrix" values="1 0 0 0 0, 0 1 0 0 0, 0 0 1 0 0, 0 0 0 -2.5 1.5" in="noise" result="texture" />
          <feComposite operator="in" in="SourceGraphic" in2="texture" />
        </filter>
      </svg>

      {/* Sidebar */}
      <aside className="w-72 bg-gradient-to-b from-[#132920] to-[#0b1a14] text-gray-200 border-r border-[#152e24] flex flex-col z-50 transition-transform">
        <div className="p-8 pb-4 flex items-center gap-3 font-brand text-xl font-bold text-white tracking-wide">
          <span className="bg-[#c1571f] text-white font-sans text-sm px-2 py-1.5 rounded-md font-bold leading-none tracking-normal">SB</span>
          SurplusBridge
        </div>
        
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto mt-4">
          <NavLink to="/dashboard" className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-medium ${isActive ? 'bg-white/10 text-white border-l-4 border-[#d79c3b] [&>svg]:opacity-100' : 'text-gray-400 hover:bg-white/5 hover:text-white [&>svg]:opacity-70'}`}>
            <LayoutDashboard size={20} className="transition-opacity" />
            <span>Dashboard</span>
          </NavLink>
          <NavLink to="/browse" className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-medium ${isActive ? 'bg-white/10 text-white border-l-4 border-[#d79c3b] [&>svg]:opacity-100' : 'text-gray-400 hover:bg-white/5 hover:text-white [&>svg]:opacity-70'}`}>
            <Search size={20} className="transition-opacity" />
            <span>Browse Food</span>
          </NavLink>
          {(user?.role === 'supplier' || user?.role === 'admin') && (
            <NavLink to="/mylistings" className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-medium ${isActive ? 'bg-white/10 text-white border-l-4 border-[#d79c3b] [&>svg]:opacity-100' : 'text-gray-400 hover:bg-white/5 hover:text-white [&>svg]:opacity-70'}`}>
              <Package size={20} className="transition-opacity" />
              <span>My Listings</span>
            </NavLink>
          )}
          <NavLink to="/orders" className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-medium ${isActive ? 'bg-white/10 text-white border-l-4 border-[#d79c3b] [&>svg]:opacity-100' : 'text-gray-400 hover:bg-white/5 hover:text-white [&>svg]:opacity-70'}`}>
            <ShoppingCart size={20} className="transition-opacity" />
            <span>Orders</span>
          </NavLink>
          {user?.role === 'admin' && (
            <>
              <div className="pt-4 pb-2 px-4 text-xs font-mono font-bold tracking-wider text-[#6b665c] uppercase">Admin Controls</div>
              <NavLink to="/admin/dashboard" className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-medium ${isActive ? 'bg-purple-500/20 text-white border-l-4 border-purple-500 [&>svg]:opacity-100' : 'text-gray-400 hover:bg-white/5 hover:text-white [&>svg]:opacity-70'}`}>
                <Shield size={20} className="transition-opacity" />
                <span>Admin Dashboard</span>
              </NavLink>
              <NavLink to="/admin/users" className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-medium ${isActive ? 'bg-purple-500/20 text-white border-l-4 border-purple-500 [&>svg]:opacity-100' : 'text-gray-400 hover:bg-white/5 hover:text-white [&>svg]:opacity-70'}`}>
                <Users size={20} className="transition-opacity" />
                <span>User Management</span>
              </NavLink>
            </>
          )}
        </nav>

        <div className="p-4 mt-auto">
          <div className="flex items-center gap-3 p-4 bg-white/5 rounded-xl mb-4 border border-white/5 shadow-sm">
            <div className="w-10 h-10 rounded-full bg-[#c1571f] text-white flex items-center justify-center font-bold text-lg">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="font-semibold text-sm text-white truncate">{user?.name}</p>
              <p className="text-xs text-gray-400 uppercase tracking-wider font-medium mt-1">{user?.role}</p>
            </div>
          </div>
          <button onClick={logout} className="w-full flex items-center gap-3 px-6 py-4 text-[#b8462f] border-t border-white/5 hover:text-red-400 transition-colors font-semibold">
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative z-0">
        <header className="px-12 py-5 flex items-center justify-between sticky top-0 z-20 bg-[#132920] text-white">
           <div className="text-xl font-brand font-semibold tracking-tight">Welcome back, {user?.name}!</div>
           <div className="text-sm font-mono text-gray-400">{new Date().toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '/')}</div>
        </header>
        <div className="flex-1 overflow-y-auto px-6 md:px-12 pb-12 pt-12 animate-in fade-in duration-300">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
