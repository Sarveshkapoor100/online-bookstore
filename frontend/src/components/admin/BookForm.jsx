import { useState, useEffect } from 'react';

export default function BookForm({ book, categories, onSubmit, loading }) {
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    publisher: '',
    isbn: '',
    category_id: '',
    description: '',
    price: '',
    stock: '',
  });
  const [coverImage, setCoverImage] = useState(null);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    if (book) {
      setFormData({
        title: book.title || '',
        author: book.author || '',
        publisher: book.publisher || '',
        isbn: book.isbn || '',
        category_id: book.category_id || book.category?._id || '',
        description: book.description || '',
        price: book.price || '',
        stock: book.stock || '',
      });
      if (book.cover_image_url) {
        setPreview(book.cover_image_url);
      }
    }
  }, [book]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCoverImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      data.append(key, value);
    });
    if (coverImage) {
      data.append('cover_image', coverImage);
    }
    onSubmit(data);
  };

  const inputClass =
    'w-full px-4 py-3 bg-surface-50 border border-surface-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all';

  return (
    <form onSubmit={handleSubmit} className="space-y-5" id="book-form">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1.5">Title *</label>
          <input type="text" name="title" value={formData.title} onChange={handleChange} required className={inputClass} placeholder="Enter book title" />
        </div>
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1.5">Author *</label>
          <input type="text" name="author" value={formData.author} onChange={handleChange} required className={inputClass} placeholder="Author name" />
        </div>
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1.5">Publisher *</label>
          <input type="text" name="publisher" value={formData.publisher} onChange={handleChange} required className={inputClass} placeholder="Publisher name" />
        </div>
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1.5">ISBN *</label>
          <input type="text" name="isbn" value={formData.isbn} onChange={handleChange} required className={inputClass} placeholder="ISBN-10 or ISBN-13" />
        </div>
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1.5">Category *</label>
          <select name="category_id" value={formData.category_id} onChange={handleChange} required className={inputClass}>
            <option value="">Select category</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>{cat.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1.5">Price (₹) *</label>
          <input type="number" name="price" value={formData.price} onChange={handleChange} required min="1" step="0.01" className={inputClass} placeholder="0.00" />
        </div>
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1.5">Stock *</label>
          <input type="number" name="stock" value={formData.stock} onChange={handleChange} required min="0" className={inputClass} placeholder="0" />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-surface-700 mb-1.5">Description *</label>
        <textarea name="description" value={formData.description} onChange={handleChange} required rows={4} className={inputClass} placeholder="Write a brief description..." />
      </div>

      {/* Cover Image Upload */}
      <div>
        <label className="block text-sm font-medium text-surface-700 mb-1.5">Cover Image</label>
        <div className="flex items-start gap-4">
          {preview && (
            <img src={preview} alt="Cover preview" className="w-24 h-36 object-cover rounded-lg shadow-sm border border-surface-200" />
          )}
          <label className="flex-1 flex flex-col items-center justify-center px-6 py-8 border-2 border-dashed border-surface-300 rounded-xl cursor-pointer hover:border-primary-400 hover:bg-primary-50/30 transition-colors">
            <svg className="w-8 h-8 text-surface-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            <span className="text-sm text-surface-500">Click to upload cover image</span>
            <span className="text-xs text-surface-400 mt-1">PNG, JPG, WEBP up to 5MB</span>
            <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" id="book-cover-upload" />
          </label>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-500 text-white font-semibold rounded-xl hover:from-primary-700 hover:to-primary-600 shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        id="book-form-submit"
      >
        {loading ? 'Saving...' : book ? 'Update Book' : 'Add Book'}
      </button>
    </form>
  );
}
