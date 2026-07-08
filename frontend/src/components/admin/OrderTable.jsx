import { formatPrice, formatDate } from '../../utils/helpers';
import { ORDER_STATUS } from '../../utils/constants';

export default function OrderTable({ orders, onStatusChange, isAdmin = false }) {
  return (
    <div className="overflow-x-auto" id="order-table">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs font-semibold text-surface-500 uppercase tracking-wider border-b border-surface-200">
            <th className="pb-3 pr-4">Order ID</th>
            {isAdmin && <th className="pb-3 pr-4">Customer</th>}
            <th className="pb-3 pr-4">Items</th>
            <th className="pb-3 pr-4">Total</th>
            <th className="pb-3 pr-4">Status</th>
            <th className="pb-3 pr-4">Date</th>
            {isAdmin && <th className="pb-3">Actions</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-100">
          {orders.map((order) => {
            const status = ORDER_STATUS[order.status] || ORDER_STATUS.pending;
            return (
              <tr key={order._id} className="hover:bg-surface-50 transition-colors">
                <td className="py-3 pr-4">
                  <span className="font-mono text-xs text-surface-600">#{order._id?.slice(-8)}</span>
                </td>
                {isAdmin && (
                  <td className="py-3 pr-4">
                    <span className="text-surface-700">{order.user?.name || 'Unknown'}</span>
                  </td>
                )}
                <td className="py-3 pr-4">
                  <span className="text-surface-600">{order.items?.length || 0} items</span>
                </td>
                <td className="py-3 pr-4">
                  <span className="font-semibold text-surface-900">{formatPrice(order.total_amount)}</span>
                </td>
                <td className="py-3 pr-4">
                  <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${status.color}`}>
                    {status.label}
                  </span>
                </td>
                <td className="py-3 pr-4">
                  <span className="text-surface-500">{formatDate(order.created_at)}</span>
                </td>
                {isAdmin && onStatusChange && (
                  <td className="py-3">
                    <select
                      value={order.status}
                      onChange={(e) => onStatusChange(order._id, e.target.value)}
                      className="px-2 py-1 border border-surface-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-primary-500"
                      id={`order-status-${order._id}`}
                    >
                      {Object.entries(ORDER_STATUS).map(([key, val]) => (
                        <option key={key} value={key}>{val.label}</option>
                      ))}
                    </select>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>

      {orders.length === 0 && (
        <div className="text-center py-12 text-surface-400">
          <p className="text-lg font-medium">No orders found</p>
        </div>
      )}
    </div>
  );
}
