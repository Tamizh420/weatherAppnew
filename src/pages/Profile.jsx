import React from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Shield, Calendar, LogOut } from 'lucide-react';

const Profile = () => {
  const { user, logout } = useAuth();

  if (!user) return null;

  const joinedDate = user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-GB', {
    year: 'numeric', month: 'long', day: 'numeric'
  }) : 'Recently';

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in duration-300">
      <div>
        <h1 className="text-4xl md:text-5xl font-brand text-[#132920] mb-2">Your Profile</h1>
        <p className="text-lg text-[#6b665c] max-w-2xl leading-relaxed">
          Manage your account details and preferences.
        </p>
      </div>

      <div className="bg-[#fffdf8] border border-[#e3dcd1] rounded-2xl shadow-sm overflow-hidden relative">
        {/* Decorative background element */}
        <div className="h-32 bg-gradient-to-r from-[#132920] to-[#254d3d]"></div>
        
        <div className="px-8 pb-8">
          <div className="flex flex-col sm:flex-row items-center sm:items-end -mt-16 sm:-mt-12 gap-6 mb-8">
            <div className="w-32 h-32 rounded-full border-4 border-[#fffdf8] bg-[#c1571f] text-white flex items-center justify-center text-5xl font-bold shadow-md">
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h2 className="text-3xl font-brand text-[#132920]">{user.name}</h2>
              <div className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 bg-white border border-[#e3dcd1] rounded-full text-sm font-medium text-[#6b665c]">
                <Shield size={14} className={user.role === 'admin' ? 'text-purple-600' : 'text-[#c1571f]'} />
                <span className="uppercase tracking-wider font-mono text-[11px]">{user.role} Account</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-6">
              <div className="flex items-start gap-4 p-4 rounded-xl bg-white/50 border border-transparent hover:border-[#e3dcd1] hover:bg-white transition-all">
                <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <User size={20} />
                </div>
                <div>
                  <p className="text-xs font-mono uppercase tracking-wider text-[#a39e93] font-semibold mb-1">Full Name</p>
                  <p className="font-medium text-[#2b2b2b]">{user.name}</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-xl bg-white/50 border border-transparent hover:border-[#e3dcd1] hover:bg-white transition-all">
                <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <Mail size={20} />
                </div>
                <div>
                  <p className="text-xs font-mono uppercase tracking-wider text-[#a39e93] font-semibold mb-1">Email Address</p>
                  <p className="font-medium text-[#2b2b2b]">{user.email}</p>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-start gap-4 p-4 rounded-xl bg-white/50 border border-transparent hover:border-[#e3dcd1] hover:bg-white transition-all">
                <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <Shield size={20} />
                </div>
                <div>
                  <p className="text-xs font-mono uppercase tracking-wider text-[#a39e93] font-semibold mb-1">Account Role</p>
                  <p className="font-medium text-[#2b2b2b] capitalize">{user.role}</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-xl bg-white/50 border border-transparent hover:border-[#e3dcd1] hover:bg-white transition-all">
                <div className="w-10 h-10 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                  <Calendar size={20} />
                </div>
                <div>
                  <p className="text-xs font-mono uppercase tracking-wider text-[#a39e93] font-semibold mb-1">Member Since</p>
                  <p className="font-medium text-[#2b2b2b]">{joinedDate}</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-8 pt-8 border-t border-dashed border-[#e3dcd1] flex justify-end">
             <button onClick={logout} className="flex items-center gap-2 px-6 py-3 rounded-xl bg-red-50 text-[#b8462f] hover:bg-red-100 font-semibold transition-colors">
               <LogOut size={18} /> Sign Out
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
