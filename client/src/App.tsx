import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import HomePage from './pages/HomePage';
import AdminPage from './pages/AdminPage';
import CategoryPage from './pages/CategoryPage';
import ProductPage from './pages/ProductPage';
import SearchPage from './pages/SearchPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import CartPage from './pages/CartPage';
import FavoritesPage from './pages/FavoritesPage';
import AboutPage from './pages/AboutPage';
import DeliveryPage from './pages/DeliveryPage';
import KitsPage from './pages/KitsPage';
import ReturnsPage from './pages/ReturnsPage';
import SharedWishlistPage from './pages/SharedWishlistPage';
import CheckoutPage from './pages/CheckoutPage';
import ProtectedRoute from './components/common/ProtectedRoute';
import Models3DPage from './pages/Models3DPage';
import ConfiguratorPage from './pages/ConfiguratorPage';
import BlogPage from './pages/Blog/BlogPage';
import BlogPostPage from './pages/Blog/BlogPostPage';
import ChatWidget from './components/ui/ChatWidget';
import AddToCartModal from './components/common/AddToCartModal';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { FavoritesProvider } from './contexts/FavoritesContext';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <FavoritesProvider>
          <Router>
            <Routes>
              <Route path="/" element={<Layout />}>
                <Route index element={<HomePage />} />
                <Route path="category/:id" element={<CategoryPage />} />
                <Route path="kits" element={<KitsPage />} />
                <Route path="3d-models" element={<Models3DPage />} />
                <Route path="configurator" element={<ConfiguratorPage />} />
                <Route path="search" element={<SearchPage />} />
                <Route path="product/:id" element={<ProductPage />} />
                <Route path="cart" element={<CartPage />} />
                <Route path="favorites" element={<FavoritesPage />} />
                <Route path="shared-wishlist/:id" element={<SharedWishlistPage />} />
                <Route path="login" element={<LoginPage />} />
                <Route path="register" element={<RegisterPage />} />
                <Route path="about" element={<AboutPage />} />
                <Route path="delivery" element={<DeliveryPage />} />
                <Route path="returns" element={<ReturnsPage />} />
                <Route path="blog" element={<BlogPage />} />
                <Route path="blog/:id" element={<BlogPostPage />} />
                
                {/* Protected Routes for any logged in user */}
                <Route element={<ProtectedRoute />}>
                  <Route path="profile" element={<ProfilePage />} />
                  <Route path="checkout" element={<CheckoutPage />} />
                </Route>

                {/* Protected Routes for ADMIN only */}
                <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
                  <Route path="admin" element={<AdminPage />} />
                </Route>
              </Route>
            </Routes>
            <ChatWidget />
            <AddToCartModal />
          </Router>
        </FavoritesProvider>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
