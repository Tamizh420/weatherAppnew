import React from 'react';
import { useAuth } from '../context/AuthContext';
import { TrendingUp, Package, Users, ShoppingCart } from 'lucide-react';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Dashboard Overview</h1>
        <p className="text-muted">Here's what's happening with your supply chain today.</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card glass-panel">
          <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--accent-color)' }}>
            <TrendingUp size={24} />
          </div>
          <div className="stat-info">
            <h3>Total Revenue</h3>
            <p className="stat-value">$45,231.89</p>
            <span className="stat-change positive">+20.1% from last month</span>
          </div>
        </div>
        
        <div className="stat-card glass-panel">
          <div className="stat-icon" style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}>
            <Package size={24} />
          </div>
          <div className="stat-info">
            <h3>Active Products</h3>
            <p className="stat-value">2,345</p>
            <span className="stat-change">+12 new this week</span>
          </div>
        </div>

        <div className="stat-card glass-panel">
          <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}>
            <ShoppingCart size={24} />
          </div>
          <div className="stat-info">
            <h3>Pending Orders</h3>
            <p className="stat-value">124</p>
            <span className="stat-change warning">Requires attention</span>
          </div>
        </div>

        <div className="stat-card glass-panel">
          <div className="stat-icon" style={{ background: 'rgba(168, 85, 247, 0.1)', color: '#a855f7' }}>
            <Users size={24} />
          </div>
          <div className="stat-info">
            <h3>Total Suppliers</h3>
            <p className="stat-value">48</p>
            <span className="stat-change">+3 new this month</span>
          </div>
        </div>
      </div>

      <div className="recent-activity glass-panel mt-4">
         <h2>Recent Orders</h2>
         <div className="table-responsive">
            <table className="data-table">
               <thead>
                  <tr>
                     <th>Order ID</th>
                     <th>Customer</th>
                     <th>Amount</th>
                     <th>Status</th>
                     <th>Date</th>
                  </tr>
               </thead>
               <tbody>
                  <tr>
                     <td>#ORD-7352</td>
                     <td>Acme Corp</td>
                     <td>$1,250.00</td>
                     <td><span className="badge badge-success">Delivered</span></td>
                     <td>Today, 10:30 AM</td>
                  </tr>
                  <tr>
                     <td>#ORD-7353</td>
                     <td>Global Foods</td>
                     <td>$890.50</td>
                     <td><span className="badge badge-warning">Processing</span></td>
                     <td>Today, 09:15 AM</td>
                  </tr>
                  <tr>
                     <td>#ORD-7354</td>
                     <td>Local Diner</td>
                     <td>$345.00</td>
                     <td><span className="badge badge-info">Shipped</span></td>
                     <td>Yesterday</td>
                  </tr>
               </tbody>
            </table>
         </div>
      </div>
    </div>
  );
};

export default Dashboard;
