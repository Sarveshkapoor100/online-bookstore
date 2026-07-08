import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { bookApi } from '../../api/bookApi';
import { categoryApi } from '../../api/categoryApi';
import BookForm from '../../components/admin/BookForm';
import Alert from '../../components/common/Alert';
import { getErrorMessage } from '../../utils/helpers';

export default function AddBookPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    categoryApi.getCategories()
      .then((res) => setCategories(res.data.data || []))
      .catch(() => {});
  }, []);

  const handleSubmit = async (formData) => {
    setLoading(true);
    setMessage(null);
    try {
      await bookApi.createBook(formData);
      navigate('/admin/books', { state: { message: 'Book added successfully!' } });
    } catch (err) {
      setMessage({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl fade-in">
      <h1 className="text-2xl font-bold text-surface-900 mb-2">Add New Book</h1>
      <p className="text-surface-500 mb-8">Fill in the details below to add a new book to the store.</p>

      {message && <div className="mb-6"><Alert type={message.type} message={message.text} onClose={() => setMessage(null)} /></div>}

      <div className="bg-white rounded-2xl shadow-sm border border-surface-100 p-8">
        <BookForm categories={categories} onSubmit={handleSubmit} loading={loading} />
      </div>
    </div>
  );
}
