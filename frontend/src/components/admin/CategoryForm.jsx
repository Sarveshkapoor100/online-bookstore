import { useState } from 'react';

export default function CategoryForm({ category, onSubmit, onCancel, loading }) {
  const [name, setName] = useState(category?.name || '');
  const [description, setDescription] = useState(category?.description || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ name, description });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" id="category-form">
      <div>
        <label className="block text-sm font-medium text-surface-700 mb-1.5">Category Name *</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full px-4 py-3 bg-surface-50 border border-surface-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
          placeholder="e.g. Fiction, Technology, Science"
          id="category-name-input"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-surface-700 mb-1.5">Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full px-4 py-3 bg-surface-50 border border-surface-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
          placeholder="Brief description of the category"
          id="category-desc-input"
        />
      </div>
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 px-4 py-2.5 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition-colors disabled:opacity-50"
          id="category-form-submit"
        >
          {loading ? 'Saving...' : category ? 'Update' : 'Add Category'}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 border border-surface-300 text-surface-600 font-medium rounded-xl hover:bg-surface-50 transition-colors"
            id="category-form-cancel"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
