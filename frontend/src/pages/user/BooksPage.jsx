import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { bookApi } from '../../api/bookApi';
import { categoryApi } from '../../api/categoryApi';
import BookGrid from '../../components/books/BookGrid';
import BookFilter from '../../components/books/BookFilter';
import SearchBar from '../../components/books/SearchBar';
import Pagination from '../../components/common/Pagination';
import { ITEMS_PER_PAGE } from '../../utils/constants';

export default function BooksPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [showMobileFilter, setShowMobileFilter] = useState(false);

  const filters = {
    page: parseInt(searchParams.get('page')) || 1,
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    sort: searchParams.get('sort') || 'newest',
    min_price: searchParams.get('min_price') || '',
    max_price: searchParams.get('max_price') || '',
  };

  useEffect(() => {
    categoryApi.getCategories()
      .then((res) => setCategories(res.data.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const fetchBooks = async () => {
      setLoading(true);
      try {
        const params = { limit: ITEMS_PER_PAGE };
        Object.entries(filters).forEach(([key, value]) => {
          if (value) params[key] = value;
        });
        const res = await bookApi.getBooks(params);
        setBooks(res.data.data || []);
        setPagination(res.data.pagination || { page: 1, pages: 1, total: 0 });
      } catch (err) {
        console.error('Failed to load books:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBooks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.toString()]);

  const handleFilterChange = (newFilters) => {
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value && value !== '' && key !== 'page') params.set(key, value);
      if (key === 'page' && value > 1) params.set(key, value);
    });
    setSearchParams(params);
  };

  const handleSearch = (query) => {
    handleFilterChange({ ...filters, search: query, page: 1 });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-surface-900">Browse Books</h1>
        <p className="text-surface-500 mt-1">
          {pagination.total > 0 ? `${pagination.total} books found` : 'Explore our collection'}
        </p>
      </div>

      {/* Search */}
      <div className="mb-6 flex gap-3">
        <div className="flex-1">
          <SearchBar onSearch={handleSearch} />
        </div>
        <button
          onClick={() => setShowMobileFilter(!showMobileFilter)}
          className="lg:hidden px-4 py-3 bg-white border border-surface-200 rounded-xl text-surface-600 hover:bg-surface-50 transition-colors"
          id="toggle-filter-btn"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>
        </button>
      </div>

      <div className="flex gap-8">
        {/* Sidebar Filter - Desktop */}
        <div className="hidden lg:block w-64 flex-shrink-0">
          <BookFilter categories={categories} filters={filters} onFilterChange={handleFilterChange} />
        </div>

        {/* Mobile Filter */}
        {showMobileFilter && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div className="absolute inset-0 bg-black/50" onClick={() => setShowMobileFilter(false)} />
            <div className="absolute right-0 top-0 h-full w-80 bg-white p-6 overflow-y-auto slide-up">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Filters</h3>
                <button onClick={() => setShowMobileFilter(false)} className="text-surface-500">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              <BookFilter categories={categories} filters={filters} onFilterChange={(f) => { handleFilterChange(f); setShowMobileFilter(false); }} />
            </div>
          </div>
        )}

        {/* Books Grid */}
        <div className="flex-1">
          <BookGrid books={books} loading={loading} />
          <Pagination page={pagination.page} totalPages={pagination.pages} onPageChange={(p) => handleFilterChange({ ...filters, page: p })} />
        </div>
      </div>
    </div>
  );
}
