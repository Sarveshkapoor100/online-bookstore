import { useState, useEffect } from 'react';
import { orderApi } from '../../api/orderApi';
import StatsCard from '../../components/admin/StatsCard';
import OrderTable from '../../components/admin/OrderTable';
import Loader from '../../components/common/Loader';
import { formatPrice } from '../../utils/helpers';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await orderApi.getDashboard();
        setStats(res.data.data);
      } catch (err) {
        console.error('Failed to load dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <Loader size="lg" text="Loading dashboard..." />;

  return (
    <div className="fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-surface-900">Dashboard</h1>
        <p className="text-surface-500 mt-1">Welcome back, Admin! Here&apos;s your store overview.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Total Books"
          value={stats?.total_books || 0}
          color="primary"
          icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>}
        />
        <StatsCard
          title="Total Users"
          value={stats?.total_users || 0}
          color="info"
          icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>}
        />
        <StatsCard
          title="Total Orders"
          value={stats?.total_orders || 0}
          color="accent"
          icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
        />
        <StatsCard
          title="Revenue"
          value={formatPrice(stats?.total_revenue || 0)}
          color="success"
          icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
        />
      </div>

      {/* Order Status Breakdown */}
      {stats?.order_status_counts && (
        <div className="bg-white rounded-2xl shadow-sm border border-surface-100 p-6 mb-8">
          <h2 className="text-lg font-semibold text-surface-900 mb-4">Order Status Breakdown</h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {Object.entries(stats.order_status_counts).map(([status, count]) => (
              <div key={status} className="text-center p-3 bg-surface-50 rounded-xl">
                <p className="text-2xl font-bold text-surface-900">{count}</p>
                <p className="text-xs text-surface-500 capitalize mt-1">{status}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Stock Alerts */}
      {stats?.stock_alerts && stats.stock_alerts.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-red-200 p-6 mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-red-50 rounded-lg">
              <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-surface-900">Stock Alerts</h2>
              <p className="text-xs text-surface-500">{stats.stock_alerts.length} book(s) need attention</p>
            </div>
          </div>
          <div className="space-y-3">
            {stats.stock_alerts.map((book) => (
              <div
                key={book._id}
                className={`flex items-center gap-4 p-3 rounded-xl border ${
                  book.alert_type === 'out_of_stock'
                    ? 'bg-red-50 border-red-200'
                    : 'bg-amber-50 border-amber-200'
                }`}
              >
                <img
                  src={book.cover_image_url || '/placeholder.png'}
                  alt={book.title}
                  className="w-10 h-14 object-cover rounded-lg shadow-sm"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-surface-900 truncate">{book.title}</p>
                  <p className="text-xs text-surface-500">{book.author}</p>
                </div>
                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap ${
                    book.alert_type === 'out_of_stock'
                      ? 'bg-red-500 text-white'
                      : 'bg-amber-500 text-white'
                  }`}
                >
                  {book.alert_type === 'out_of_stock'
                    ? '❌ Out of Stock'
                    : `⚠️ Only ${book.stock} left`}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Orders */}
      <div className="bg-white rounded-2xl shadow-sm border border-surface-100 p-6">
        <h2 className="text-lg font-semibold text-surface-900 mb-4">Recent Orders</h2>
        <OrderTable orders={stats?.recent_orders || []} isAdmin />
      </div>
    </div>
  );
}
