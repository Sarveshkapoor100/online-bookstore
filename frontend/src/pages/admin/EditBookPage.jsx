import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { bookApi } from '../../api/bookApi';
import { categoryApi } from '../../api/categoryApi';
import BookForm from '../../components/admin/BookForm';
import Loader from '../../components/common/Loader';
import Alert from '../../components/common/Alert';
import { getErrorMessage } from '../../utils/helpers';

export default function EditBookPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [bookRes, catsRes] = await Promise.all([
          bookApi.getBook(id),
          categoryApi.getCategories(),
        ]);
        setBook(bookRes.data.data);
        setCategories(catsRes.data.data || []);
      } catch (err) {
        console.error('Failed to load book:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleSubmit = async (formData) => {
    setSaving(true);
    setMessage(null);
    try {
      await bookApi.updateBook(id, formData);
      navigate('/admin/books', { state: { message: 'Book updated successfully!' } });
    } catch (err) {
      setMessage({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader text="Loading book..." />;

  return (
    <div className="max-w-3xl fade-in">
      <h1 className="text-2xl font-bold text-surface-900 mb-2">Edit Book</h1>
      <p className="text-surface-500 mb-8">Update the details for &quot;{book?.title}&quot;</p>

      {message && <div className="mb-6"><Alert type={message.type} message={message.text} onClose={() => setMessage(null)} /></div>}

      <div className="bg-white rounded-2xl shadow-sm border border-surface-100 p-8">
        <BookForm book={book} categories={categories} onSubmit={handleSubmit} loading={saving} />
      </div>
    </div>
  );
}
