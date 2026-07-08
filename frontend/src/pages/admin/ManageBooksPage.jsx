import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookApi } from '../../api/bookApi';
import { formatPrice } from '../../utils/helpers';
import { PLACEHOLDER_BOOK_COVER } from '../../utils/constants';
import Loader from '../../components/common/Loader';
import Alert from '../../components/common/Alert';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';

export default function ManageBooksPage() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [deleteModal, setDeleteModal] = useState(null);
  const [message, setMessage] = useState(null);

  const fetchBooks = async (page = 1) => {
    setLoading(true);
    try {
      const res = await bookApi.getBooks({ page, limit: 10 });
      setBooks(res.data.data || []);
      setPagination(res.data.pagination || { page: 1, pages: 1 });
    } catch (err) {
      console.error('Failed to load books:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBooks(); }, []);

  const handleDelete = async () => {
    try {
      await bookApi.deleteBook(deleteModal._id);
      setMessage({ type: 'success', text: `"${deleteModal.title}" deleted successfully.` });
      setDeleteModal(null);
      fetchBooks(pagination.page);
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to delete book.' });
    }
  };

  if (loading) return <Loader text="Loading books..." />;

  return (
    <div className="fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Manage Books</h1>
          <p className="text-surface-500 mt-1">{pagination.total || books.length} books in store</p>
        </div>
        <Link to="/admin/books/add" className="flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 shadow-md transition-all" id="add-book-btn">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v12m6-6H6" /></svg>
          Add Book
        </Link>
      </div>

      {message && <div className="mb-4"><Alert type={message.type} message={message.text} onClose={() => setMessage(null)} /></div>}

      <div className="bg-white rounded-2xl shadow-sm border border-surface-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-surface-50">
            <tr className="text-left text-xs font-semibold text-surface-500 uppercase tracking-wider">
              <th className="px-6 py-3">Book</th>
              <th className="px-6 py-3">ISBN</th>
              <th className="px-6 py-3">Price</th>
              <th className="px-6 py-3">Stock</th>
              <th className="px-6 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-100">
            {books.map((book) => (
              <tr key={book._id} className="hover:bg-surface-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <img src={book.cover_image_url || PLACEHOLDER_BOOK_COVER} alt="" className="w-10 h-14 object-cover rounded-lg shadow-sm" />
                    <div>
                      <p className="font-medium text-surface-900 line-clamp-1">{book.title}</p>
                      <p className="text-xs text-surface-500">{book.author}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 font-mono text-xs text-surface-600">{book.isbn}</td>
                <td className="px-6 py-4 font-semibold">{formatPrice(book.price)}</td>
                <td className="px-6 py-4">
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${book.stock > 5 ? 'bg-green-100 text-green-700' : book.stock > 0 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                    {book.stock}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <Link to={`/admin/books/edit/${book._id}`} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </Link>
                    <button onClick={() => setDeleteModal(book)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination page={pagination.page} totalPages={pagination.pages} onPageChange={fetchBooks} />

      {/* Delete Confirmation Modal */}
      <Modal isOpen={!!deleteModal} onClose={() => setDeleteModal(null)} title="Delete Book" size="sm">
        <p className="text-surface-600 mb-6">
          Are you sure you want to delete <strong>{deleteModal?.title}</strong>? This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <button onClick={handleDelete} className="flex-1 px-4 py-2.5 bg-red-600 text-white font-medium rounded-xl hover:bg-red-700 transition-colors" id="confirm-delete-btn">Delete</button>
          <button onClick={() => setDeleteModal(null)} className="flex-1 px-4 py-2.5 border border-surface-300 text-surface-600 font-medium rounded-xl hover:bg-surface-50 transition-colors">Cancel</button>
        </div>
      </Modal>
    </div>
  );
}
