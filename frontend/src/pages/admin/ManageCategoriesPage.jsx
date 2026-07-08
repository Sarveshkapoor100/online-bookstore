import { useState, useEffect } from 'react';
import { categoryApi } from '../../api/categoryApi';
import CategoryForm from '../../components/admin/CategoryForm';
import Modal from '../../components/common/Modal';
import Alert from '../../components/common/Alert';
import Loader from '../../components/common/Loader';
import { getErrorMessage, formatDate } from '../../utils/helpers';

export default function ManageCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [editCategory, setEditCategory] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [deleteModal, setDeleteModal] = useState(null);

  const fetchCategories = async () => {
    try {
      const res = await categoryApi.getCategories();
      setCategories(res.data.data || []);
    } catch (err) {
      console.error('Failed to load categories:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCategories(); }, []);

  const handleAdd = async (data) => {
    setSaving(true);
    try {
      await categoryApi.createCategory(data);
      setMessage({ type: 'success', text: 'Category created!' });
      setShowAddForm(false);
      fetchCategories();
    } catch (err) {
      setMessage({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (data) => {
    setSaving(true);
    try {
      await categoryApi.updateCategory(editCategory._id, data);
      setMessage({ type: 'success', text: 'Category updated!' });
      setEditCategory(null);
      fetchCategories();
    } catch (err) {
      setMessage({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await categoryApi.deleteCategory(deleteModal._id);
      setMessage({ type: 'success', text: `"${deleteModal.name}" deleted.` });
      setDeleteModal(null);
      fetchCategories();
    } catch (err) {
      setMessage({ type: 'error', text: getErrorMessage(err) });
    }
  };

  if (loading) return <Loader text="Loading categories..." />;

  return (
    <div className="fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Manage Categories</h1>
          <p className="text-surface-500 mt-1">{categories.length} categories</p>
        </div>
        <button onClick={() => { setShowAddForm(!showAddForm); setEditCategory(null); }} className="flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 shadow-md transition-all" id="add-category-btn">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v12m6-6H6" /></svg>
          Add Category
        </button>
      </div>

      {message && <div className="mb-4"><Alert type={message.type} message={message.text} onClose={() => setMessage(null)} /></div>}

      {/* Add Form */}
      {showAddForm && (
        <div className="bg-white rounded-2xl shadow-sm border border-surface-100 p-6 mb-6 fade-in">
          <h2 className="text-lg font-semibold text-surface-900 mb-4">New Category</h2>
          <CategoryForm onSubmit={handleAdd} onCancel={() => setShowAddForm(false)} loading={saving} />
        </div>
      )}

      {/* Categories Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-surface-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-surface-50">
            <tr className="text-left text-xs font-semibold text-surface-500 uppercase tracking-wider">
              <th className="px-6 py-3">Name</th>
              <th className="px-6 py-3">Description</th>
              <th className="px-6 py-3">Created</th>
              <th className="px-6 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-100">
            {categories.map((cat) => (
              <tr key={cat._id} className="hover:bg-surface-50 transition-colors">
                <td className="px-6 py-4 font-medium text-surface-900">{cat.name}</td>
                <td className="px-6 py-4 text-surface-500 max-w-xs truncate">{cat.description || '—'}</td>
                <td className="px-6 py-4 text-surface-500">{formatDate(cat.created_at)}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <button onClick={() => { setEditCategory(cat); setShowAddForm(false); }} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                    <button onClick={() => setDeleteModal(cat)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {categories.length === 0 && (
          <div className="text-center py-12 text-surface-400"><p>No categories yet. Add your first one!</p></div>
        )}
      </div>

      {/* Edit Modal */}
      <Modal isOpen={!!editCategory} onClose={() => setEditCategory(null)} title="Edit Category" size="sm">
        <CategoryForm category={editCategory} onSubmit={handleUpdate} onCancel={() => setEditCategory(null)} loading={saving} />
      </Modal>

      {/* Delete Modal */}
      <Modal isOpen={!!deleteModal} onClose={() => setDeleteModal(null)} title="Delete Category" size="sm">
        <p className="text-surface-600 mb-6">Delete <strong>{deleteModal?.name}</strong>? Books in this category will become uncategorized.</p>
        <div className="flex gap-3">
          <button onClick={handleDelete} className="flex-1 px-4 py-2.5 bg-red-600 text-white font-medium rounded-xl hover:bg-red-700 transition-colors">Delete</button>
          <button onClick={() => setDeleteModal(null)} className="flex-1 px-4 py-2.5 border border-surface-300 text-surface-600 font-medium rounded-xl hover:bg-surface-50 transition-colors">Cancel</button>
        </div>
      </Modal>
    </div>
  );
}
