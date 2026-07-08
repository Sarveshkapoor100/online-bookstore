import { Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute from './components/common/ProtectedRoute';

// User Pages
import HomePage from './pages/user/HomePage';
import LoginPage from './pages/user/LoginPage';
import RegisterPage from './pages/user/RegisterPage';
import BooksPage from './pages/user/BooksPage';
import BookDetailPage from './pages/user/BookDetailPage';
import CartPage from './pages/user/CartPage';
import CheckoutPage from './pages/user/CheckoutPage';
import OrderHistoryPage from './pages/user/OrderHistoryPage';
import ProfilePage from './pages/user/ProfilePage';

// Admin Pages
import DashboardPage from './pages/admin/DashboardPage';
import ManageBooksPage from './pages/admin/ManageBooksPage';
import AddBookPage from './pages/admin/AddBookPage';
import EditBookPage from './pages/admin/EditBookPage';
import ManageCategoriesPage from './pages/admin/ManageCategoriesPage';
import ManageOrdersPage from './pages/admin/ManageOrdersPage';

export default function App() {
  return (
    <Routes>
      {/* Public & User Routes */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/books" element={<BooksPage />} />
        <Route path="/books/:id" element={<BookDetailPage />} />

        {/* Guest-only Routes */}
        <Route path="/login" element={<ProtectedRoute guestOnly><LoginPage /></ProtectedRoute>} />
        <Route path="/register" element={<ProtectedRoute guestOnly><RegisterPage /></ProtectedRoute>} />

        {/* Protected User Routes */}
        <Route path="/cart" element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
        <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute><OrderHistoryPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
      </Route>

      {/* Admin Routes */}
      <Route element={<ProtectedRoute requireAdmin><AdminLayout /></ProtectedRoute>}>
        <Route path="/admin" element={<DashboardPage />} />
        <Route path="/admin/books" element={<ManageBooksPage />} />
        <Route path="/admin/books/add" element={<AddBookPage />} />
        <Route path="/admin/books/edit/:id" element={<EditBookPage />} />
        <Route path="/admin/categories" element={<ManageCategoriesPage />} />
        <Route path="/admin/orders" element={<ManageOrdersPage />} />
      </Route>
    </Routes>
  );
}
