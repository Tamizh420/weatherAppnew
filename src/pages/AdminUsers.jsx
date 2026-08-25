import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Users, UserPlus, Save } from 'lucide-react';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Create User Form State
  const [showCreate, setShowCreate] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'buyer' });
  const [createLoading, setCreateLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const { data } = await api.get('/admin/users');
      setUsers(data);
    } catch (error) {
      console.error('Error fetching users', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSupplierStatus = async (userId, status) => {
    try {
      await api.put(`/admin/users/${userId}/supplier-status`, { status });
      setUsers(users.map(u => u._id === userId ? { ...u, supplierStatus: status, role: status === 'approved' ? 'supplier' : u.role } : u));
    } catch (error) {
      console.error('Error updating supplier status', error);
      alert('Failed to update status');
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.put(`/admin/users/${userId}/role`, { role: newRole });
      setUsers(users.map(u => u._id === userId ? { ...u, role: newRole } : u));
    } catch (error) {
      console.error('Error updating role', error);
      alert('Failed to update user role');
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setCreateLoading(true);
    try {
      await api.post('/admin/users', formData);
      setFormData({ name: '', email: '', password: '', role: 'buyer' });
      setShowCreate(false);
      fetchUsers();
    } catch (error) {
      console.error('Error creating user', error);
      alert(error.response?.data?.message || 'Failed to create user');
    } finally {
      setCreateLoading(false);
    }
  };

  if (loading) {
    return <div className="p-12 text-center text-[#6b665c] font-mono animate-pulse">Loading users...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl md:text-5xl font-brand text-[#132920] mb-2">User Management</h1>
          <p className="text-lg text-[#6b665c] max-w-2xl leading-relaxed">
            Manage roles and create new accounts for the platform.
          </p>
        </div>
        <button 
          onClick={() => setShowCreate(!showCreate)}
          className="bg-[#c1571f] hover:bg-[#a64919] text-white px-6 py-3 rounded-xl flex items-center gap-2 font-semibold transition-all shadow-[0_3px_0_#a64919] active:shadow-[0_1px_0_#a64919] active:translate-y-[2px]"
        >
          <UserPlus size={20} strokeWidth={2.5} /> {showCreate ? 'Cancel' : 'Create User'}
        </button>
      </div>

      {showCreate && (
        <div className="bg-[#fffdf8] border border-[#e3dcd1] rounded-2xl p-6 shadow-sm mb-8 relative">
          <h2 className="text-xl font-brand text-[#132920] mb-4">Create New User</h2>
          <form onSubmit={handleCreateUser} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
            <div className="lg:col-span-1">
              <label className="block text-sm font-medium text-[#6b665c] mb-1">Name</label>
              <input required type="text" className="w-full bg-white border border-[#e3dcd1] rounded-xl px-4 py-2 text-[#2b2b2b] focus:outline-none focus:ring-1 focus:ring-[#c1571f] focus:border-[#c1571f]" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="John Doe" />
            </div>
            <div className="lg:col-span-1">
              <label className="block text-sm font-medium text-[#6b665c] mb-1">Email</label>
              <input required type="email" className="w-full bg-white border border-[#e3dcd1] rounded-xl px-4 py-2 text-[#2b2b2b] focus:outline-none focus:ring-1 focus:ring-[#c1571f] focus:border-[#c1571f]" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="john@example.com" />
            </div>
            <div className="lg:col-span-1">
              <label className="block text-sm font-medium text-[#6b665c] mb-1">Password</label>
              <input required type="password" minLength={6} className="w-full bg-white border border-[#e3dcd1] rounded-xl px-4 py-2 text-[#2b2b2b] focus:outline-none focus:ring-1 focus:ring-[#c1571f] focus:border-[#c1571f]" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} placeholder="******" />
            </div>
            <div className="lg:col-span-1">
              <label className="block text-sm font-medium text-[#6b665c] mb-1">Role</label>
              <select className="w-full bg-white border border-[#e3dcd1] rounded-xl px-4 py-2 text-[#2b2b2b] focus:outline-none focus:ring-1 focus:ring-[#c1571f] focus:border-[#c1571f]" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}>
                <option value="buyer">Buyer</option>
                <option value="supplier">Supplier</option>
                <option value="ngo">NGO</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="lg:col-span-1">
              <button disabled={createLoading} type="submit" className="w-full bg-[#132920] hover:bg-[#0b1a14] text-white px-6 py-2 rounded-xl flex items-center justify-center gap-2 font-semibold transition-all disabled:opacity-50 h-[42px]">
                {createLoading ? 'Saving...' : 'Save User'}
              </button>
            </div>
          </form>
        </div>
      )}

      {users.filter(u => u.supplierStatus === 'pending').length > 0 && (
        <div className="mb-12">
          <h2 className="text-2xl font-brand text-[#132920] mb-4 flex items-center gap-2">
            Supplier Requests <span className="bg-[#c1571f] text-white text-xs px-2 py-0.5 rounded-full font-sans">{users.filter(u => u.supplierStatus === 'pending').length}</span>
          </h2>
          <div className="bg-[#fffdf8] border border-[#e3dcd1] rounded-2xl shadow-sm overflow-hidden">
            <div className="hidden md:grid grid-cols-[1.5fr_2fr_1.5fr] px-8 pt-6 pb-4 font-mono text-[11px] uppercase tracking-wider text-[#6b665c] font-semibold border-b border-dashed border-[#e3dcd1]">
              <div>Name</div>
              <div>Email</div>
              <div className="text-right">Action</div>
            </div>
            <div className="flex flex-col">
              {users.filter(u => u.supplierStatus === 'pending').map((u) => (
                <div key={u._id} className="group relative transition-all duration-300 origin-top flex flex-col md:grid md:grid-cols-[1.5fr_2fr_1.5fr] px-5 md:px-8 py-5 items-start md:items-center bg-[#fffdf8] md:bg-transparent border border-[#e3dcd1] md:border-0 rounded-xl md:rounded-none mb-4 md:mb-0 gap-4 md:gap-0 [&:not(:last-child)]:md:border-b [&:not(:last-child)]:border-dashed [&:not(:last-child)]:border-[#e3dcd1]">
                  <div className="flex flex-col gap-1 w-full md:w-auto border-b border-dashed border-[#e3dcd1] md:border-b-0 pb-3 md:pb-0">
                    <span className="font-brand text-lg font-semibold text-[#132920]">{u.name}</span>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#6b665c]">ID: {u._id.substring(u._id.length - 6)}</span>
                  </div>
                  <div className="text-[#2b2b2b] flex w-full md:w-auto justify-between md:justify-start items-center">
                    <span className="md:hidden text-[11px] uppercase text-[#a39e93] font-mono font-semibold tracking-wider">Email</span>
                    <span className="font-medium text-sm">{u.email}</span>
                  </div>
                  <div className="w-full md:w-auto mt-2 md:mt-0 flex justify-end gap-3">
                    <button onClick={() => handleSupplierStatus(u._id, 'approved')} className="bg-[#5b7f5e] hover:bg-[#3f5e42] text-white px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors shadow-sm">Approve</button>
                    <button onClick={() => handleSupplierStatus(u._id, 'rejected')} className="bg-[#b8462f] hover:bg-[#9a3a27] text-white px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors shadow-sm">Reject</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div>
        <h2 className="text-2xl font-brand text-[#132920] mb-4">All Users</h2>
        <div className="bg-[#fffdf8] border border-[#e3dcd1] rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.03),0_1px_3px_rgba(0,0,0,0.05)] overflow-hidden">
        <div className="hidden md:grid grid-cols-[1.5fr_2fr_1fr_1.5fr] px-8 pt-6 pb-4 font-mono text-[11px] uppercase tracking-wider text-[#6b665c] font-semibold border-b border-dashed border-[#e3dcd1]">
          <div>Name</div>
          <div>Email</div>
          <div>Current Role</div>
          <div className="text-right">Reassign Role</div>
        </div>

        <div className="flex flex-col">
          {users.length === 0 ? (
            <div className="p-12 text-center text-[#6b665c] font-mono flex flex-col items-center gap-4">
              <Users size={48} className="text-gray-300" />
              <span>No users found.</span>
            </div>
          ) : (
            users.map((u) => (
              <div 
                key={u._id} 
                className="group relative transition-all duration-300 origin-top flex flex-col md:grid md:grid-cols-[1.5fr_2fr_1fr_1.5fr] px-5 md:px-8 py-5 items-start md:items-center bg-[#fffdf8] md:bg-transparent border border-[#e3dcd1] md:border-0 rounded-xl md:rounded-none mb-4 md:mb-0 gap-4 md:gap-0 [&:not(:last-child)]:md:border-b [&:not(:last-child)]:border-dashed [&:not(:last-child)]:border-[#e3dcd1]"
              >
                <div className="flex flex-col gap-1 w-full md:w-auto border-b border-dashed border-[#e3dcd1] md:border-b-0 pb-3 md:pb-0">
                  <span className="font-brand text-lg font-semibold text-[#132920]">{u.name}</span>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#6b665c]">ID: {u._id.substring(u._id.length - 6)}</span>
                </div>
                
                <div className="text-[#2b2b2b] flex w-full md:w-auto justify-between md:justify-start items-center">
                  <span className="md:hidden text-[11px] uppercase text-[#a39e93] font-mono font-semibold tracking-wider">Email</span>
                  <span className="font-medium text-sm">{u.email}</span>
                </div>
                
                <div className="flex w-full md:w-auto justify-between md:justify-start items-center">
                  <span className="md:hidden text-[11px] uppercase text-[#a39e93] font-mono font-semibold tracking-wider">Role</span>
                  <span className={`px-3 py-1 rounded-full text-[11px] font-mono uppercase font-bold tracking-wider ${u.role === 'admin' ? 'bg-purple-100 text-purple-700' : u.role === 'supplier' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'}`}>
                    {u.role}
                  </span>
                </div>
                
                <div className="w-full md:w-auto mt-2 md:mt-0 flex justify-end">
                   <select 
                     className="bg-white border border-[#e3dcd1] rounded-lg px-3 py-1.5 text-sm font-medium text-[#2b2b2b] focus:outline-none focus:ring-1 focus:ring-[#c1571f] w-full md:w-auto"
                     value={u.role}
                     onChange={(e) => handleRoleChange(u._id, e.target.value)}
                   >
                     <option value="buyer">Buyer</option>
                     <option value="supplier">Supplier</option>
                     <option value="ngo">NGO</option>
                     <option value="admin">Admin</option>
                   </select>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      </div>
    </div>
  );
};

export default AdminUsers;
