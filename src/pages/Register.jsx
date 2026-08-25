import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { UserPlus } from 'lucide-react';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [requestSupplier, setRequestSupplier] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      const { data } = await api.post('/auth/register', { name, email, password, requestSupplier });
      login(data);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-app-bg p-4">
      <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-white p-8 w-full max-w-md animate-in zoom-in-95 duration-300">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900">Create Account</h2>
          <p className="text-gray-500 mt-2">Join SurplusBridge</p>
        </div>
        
        {error && <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm mb-6 border border-red-100">{error}</div>}
        
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
            <input 
              type="text" 
              className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-app-primary focus:border-transparent transition-all shadow-sm"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="John Doe"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
            <input 
              type="email" 
              className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-app-primary focus:border-transparent transition-all shadow-sm"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="admin@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <input 
              type="password" 
              className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-app-primary focus:border-transparent transition-all shadow-sm"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
            />
          </div>
          <div className="flex items-center mt-4">
            <input
              id="requestSupplier"
              type="checkbox"
              className="h-4 w-4 text-app-primary focus:ring-app-primary border-gray-300 rounded cursor-pointer"
              checked={requestSupplier}
              onChange={(e) => setRequestSupplier(e.target.checked)}
            />
            <label htmlFor="requestSupplier" className="ml-2 block text-sm text-gray-700 cursor-pointer">
              Apply to become a Food Supplier
            </label>
          </div>
          <button type="submit" className="w-full bg-app-primary hover:bg-green-700 text-white rounded-xl px-4 py-3 font-semibold transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 mt-4" disabled={loading}>
            {loading ? 'Creating account...' : <><UserPlus size={18} /> Register</>}
          </button>
        </form>
        
        <div className="mt-8 text-center text-sm text-gray-500">
           Already have an account? <Link to="/login" className="text-app-accent hover:text-orange-500 font-semibold transition-colors">Sign In</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
