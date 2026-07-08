import { useState, useEffect } from 'react';
import { orderApi } from '../../api/orderApi';
import OrderTable from '../../components/admin/OrderTable';
import Loader from '../../components/common/Loader';
import Alert from '../../components/common/Alert';
import Pagination from '../../components/common/Pagination';
import { ORDER_STATUS } from '../../utils/constants';

export default function ManageOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [statusFilter, setStatusFilter] = useState('');
  const [message, setMessage] = useState(null);

  const fetchOrders = async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (statusFilter) params.status = statusFilter;
      const res = await orderApi.getAllOrders(params);
      setOrders(res.data.data || []);
      setPagination(res.data.pagination || { page: 1, pages: 1 });
    } catch (err) {
      console.error('Failed to load orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, [statusFilter]);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await orderApi.updateOrderStatus(orderId, { status: newStatus });
      setMessage({ type: 'success', text: 'Order status updated!' });
      fetchOrders(pagination.page);
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to update status.' });
    }
  };

  return (
    <div className="fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Manage Orders</h1>
          <p className="text-surface-500 mt-1">View and update order statuses</p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 bg-white border border-surface-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
          id="order-status-filter"
        >
          <option value="">All Statuses</option>
          {Object.entries(ORDER_STATUS).map(([key, val]) => (
            <option key={key} value={key}>{val.label}</option>
          ))}
        </select>
      </div>

      {message && <div className="mb-4"><Alert type={message.type} message={message.text} onClose={() => setMessage(null)} /></div>}

      {loading ? (
        <Loader text="Loading orders..." />
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-surface-100 p-6">
          <OrderTable orders={orders} isAdmin onStatusChange={handleStatusChange} />
          <Pagination page={pagination.page} totalPages={pagination.pages} onPageChange={fetchOrders} />
        </div>
      )}
    </div>
  );
}
