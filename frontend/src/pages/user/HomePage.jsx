import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { bookApi } from '../../api/bookApi';
import { categoryApi } from '../../api/categoryApi';
import BookCard from '../../components/books/BookCard';
import Loader from '../../components/common/Loader';
import { useAuth } from '../../hooks/useAuth';

export default function HomePage() {
  const [featuredBooks, setFeaturedBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [booksRes, catsRes] = await Promise.all([
          bookApi.getBooks({ limit: 8, sort: 'newest' }),
          categoryApi.getCategories(),
        ]);
        setFeaturedBooks(booksRes.data.data || []);
        setCategories(catsRes.data.data || []);
      } catch (err) {
        console.error('Failed to load home data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const categoryIcons = ['📚', '💻', '🔬', '📖', '🎨', '📊', '🌍', '🧠'];

  return (
    <div className="fade-in">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-950 via-primary-900 to-primary-800 text-white">
        {/* Background decoration */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-72 h-72 bg-primary-400 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-accent-400 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 backdrop-blur-sm rounded-full text-sm font-medium text-primary-200 mb-6">
              <span className="w-2 h-2 bg-accent-400 rounded-full animate-pulse" />
              Welcome to BookNest
            </span>

            <h1 className="text-4xl md:text-6xl font-serif font-extrabold leading-tight mb-6">
              Discover Your Next
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-accent-300 to-accent-500">
                Favourite Book
              </span>
            </h1>

            <p className="text-lg md:text-xl text-primary-200 leading-relaxed mb-8 max-w-2xl">
              Browse thousands of books across all genres. From bestsellers to hidden gems — find your perfect read at unbeatable prices.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/books"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-primary-900 font-bold rounded-xl hover:bg-primary-50 shadow-xl hover:shadow-2xl transition-all text-base"
                id="hero-browse-btn"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                Browse Collection
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 border-2 border-white/30 text-white font-bold rounded-xl hover:bg-white/10 backdrop-blur-sm transition-all text-base"
                id="hero-register-btn"
              >
                Get Started Free
              </Link>
            </div>

            {/* Stats */}
            <div className="flex gap-8 mt-12 pt-8 border-t border-white/10">
              {[
                { value: '10,000+', label: 'Books' },
                { value: '5,000+', label: 'Happy Readers' },
                { value: '50+', label: 'Categories' },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="text-2xl font-bold text-white">{stat.value}</p>
                  <p className="text-sm text-primary-300">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>


      {/* Categories Section */}
      {categories.length > 0 && (
        <section id="categories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 scroll-mt-20">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-serif font-bold text-surface-900">Top Categories</h2>
            <p className="text-surface-500 mt-2">Find books in your favourite genre</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {categories.slice(0, 8).map((cat, index) => (
              <Link
                key={cat._id}
                to={`/books?category=${cat._id}`}
                className="group flex items-center gap-3 p-4 bg-primary-50/50 rounded-2xl border border-primary-100 shadow-sm hover:shadow-md hover:bg-primary-50 hover:border-primary-300 hover:-translate-y-0.5 transition-all"
                id={`category-${cat._id}`}
              >
                <span className="text-2xl">{categoryIcons[index % categoryIcons.length]}</span>
                <div>
                  <p className="text-sm font-semibold text-surface-800 group-hover:text-primary-600 transition-colors">{cat.name}</p>
                  {cat.description && (
                    <p className="text-xs text-surface-400 mt-0.5 line-clamp-1">{cat.description}</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Books Section */}
      <section className="bg-surface-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-serif font-bold text-surface-900">New Arrivals</h2>
              <p className="text-surface-500 mt-1">Freshly added to our collection</p>
            </div>
            <Link
              to="/books"
              className="hidden sm:inline-flex items-center gap-1 text-sm font-semibold text-primary-600 hover:text-primary-700 transition-colors"
            >
              View All
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </Link>
          </div>

          {loading ? (
            <Loader text="Loading books..." />
          ) : featuredBooks.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
              {featuredBooks.map((book) => (
                <BookCard key={book._id} book={book} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-surface-400">
              <p className="text-lg">No books available yet. Check back soon!</p>
            </div>
          )}

          <div className="sm:hidden mt-8 text-center">
            <Link to="/books" className="text-sm font-semibold text-primary-600">
              View All Books →
            </Link>
          </div>
        </div>
      </section>

      {/* About Us Section */}
      <section id="about" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 scroll-mt-16">
        <div className="bg-gradient-to-br from-primary-900 to-primary-800 rounded-3xl overflow-hidden shadow-2xl relative">
          <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] mix-blend-overlay"></div>
          <div className="relative px-8 py-16 md:px-16 md:py-20 flex flex-col md:flex-row items-center gap-12">
            <div className="flex-1 text-white">
              <h2 className="text-3xl md:text-4xl font-serif font-bold mb-6">About BookNest</h2>
              <p className="text-primary-100 text-lg leading-relaxed mb-6">
                BookNest was founded on a simple principle: to make the world's greatest literature and most insightful knowledge accessible to everyone. We believe that a good book has the power to change a life, spark a revolution, or simply provide a quiet escape from the noise of the world.
              </p>
              <p className="text-primary-100 text-lg leading-relaxed">
                Whether you're looking for the latest bestseller, a timeless classic, or a niche technical manual, our curated collection and dedicated team are here to guide you on your reading journey.
              </p>
            </div>
            <div className="w-full md:w-1/3 flex justify-center">
              <div className="w-48 h-48 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-md border border-white/20 shadow-[0_0_40px_rgba(255,255,255,0.1)]">
                <svg className="w-24 h-24 text-white opacity-90" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {!isAuthenticated && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-3xl p-10 md:p-16 text-center text-white relative overflow-hidden">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute -top-20 -left-20 w-60 h-60 bg-white rounded-full blur-3xl" />
              <div className="absolute -bottom-20 -right-20 w-60 h-60 bg-accent-400 rounded-full blur-3xl" />
            </div>
            <div className="relative">
              <h2 className="text-3xl md:text-4xl font-serif font-bold mb-4">Ready to Start Reading?</h2>
              <p className="text-primary-200 text-lg mb-8 max-w-xl mx-auto">
                Join thousands of book lovers. Create your free account and start building your library today.
              </p>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-8 py-4 bg-white text-primary-700 font-bold rounded-xl hover:bg-primary-50 shadow-xl hover:shadow-2xl transition-all"
                id="cta-register-btn"
              >
                Create Free Account
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
