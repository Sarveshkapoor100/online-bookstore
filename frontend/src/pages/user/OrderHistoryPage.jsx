import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { orderApi } from '../../api/orderApi';
import OrderTable from '../../components/admin/OrderTable';
import Loader from '../../components/common/Loader';
import Alert from '../../components/common/Alert';
import Pagination from '../../components/common/Pagination';

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const location = useLocation();

  const fetchOrders = async (page = 1) => {
    setLoading(true);
    try {
      const res = await orderApi.getOrders({ page, limit: 10 });
      setOrders(res.data.data || []);
      setPagination(res.data.pagination || { page: 1, pages: 1 });
    } catch (err) {
      console.error('Failed to load orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 fade-in">
      <h1 className="text-3xl font-serif font-bold text-surface-900 mb-2">Order History</h1>
      <p className="text-surface-500 mb-8">Track and manage your past orders</p>

      {location.state?.orderPlaced && (
        <div className="mb-6"><Alert type="success" message="🎉 Order placed successfully! You will receive a confirmation soon." /></div>
      )}

      {loading ? (
        <Loader text="Loading orders..." />
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-surface-100 p-6">
          <OrderTable orders={orders} />
          <Pagination page={pagination.page} totalPages={pagination.pages} onPageChange={fetchOrders} />
        </div>
      )}
    </div>
  );
}
