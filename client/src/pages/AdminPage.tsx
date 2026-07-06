import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ProductService, CategoryService } from '../services/product.service';
import { OrderService } from '../services/order.service';
import { SupportService } from '../services/support.service';
import type { SupportMessage } from '../services/support.service';
import type { Category, Product, Order } from '../types';
import { PlusCircle, List, Package, Edit, Trash2, Copy, MessageSquare, Search, FileText, User, Phone, Truck, CreditCard } from 'lucide-react';
import { BlogService } from '../services/blog.service';
import type { BlogPost } from '../types';
import './AdminPage.css';

const AdminPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'add' | 'categories' | 'products' | 'orders' | 'support' | 'kits' | 'blog'>('add');
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [supportMessages, setSupportMessages] = useState<SupportMessage[]>([]);
  const [replyInput, setReplyInput] = useState<Record<number, string>>({});
  // Search and Sort state for Products
  const [productSearch, setProductSearch] = useState('');
  const [productSort, setProductSort] = useState<'newest' | 'oldest'>('newest');
  const [loading, setLoading] = useState(false);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [blogEditingId, setBlogEditingId] = useState<number | null>(null);
  const [blogFormData, setBlogFormData] = useState({
    title: '',
    content: '',
    imageUrl: ''
  });
  
  // Form State
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    oldPrice: '',
    hasDiscount: false,
    imageUrl: '', // still used for main image
    modelUrl: '', // 3D model URL
    categoryId: '',
    compatibleProductIds: [] as number[],
    characteristics: [] as { name: string; value: string }[],
    images: [] as string[], // additional images
    videoUrl: '', // YouTube video URL
    sizes: [] as { name: string; available: boolean }[]
  });
  const [message, setMessage] = useState('');
  const [isUploadingModel, setIsUploadingModel] = useState(false);
  const [isUploadingKitImage, setIsUploadingKitImage] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // Form State for Kits
  const [kitFormData, setKitFormData] = useState({
    name: '',
    description: '',
    price: '',
    imageUrl: '',
    categoryId: '',
    kitItemIds: [] as number[],
    videoUrl: '', // YouTube video URL
  });
  const [kitProductSearch, setKitProductSearch] = useState('');

  useEffect(() => {
    loadCategories();
    loadProducts(); // Load products immediately so they are available for the compatible selector
  }, []);

  useEffect(() => {
    let interval: number;

    if (activeTab === 'orders') loadOrders();
    if (activeTab === 'support') {
      loadSupportMessages();
      interval = window.setInterval(() => {
        loadSupportMessages(true);
      }, 5000);
    }
    if (activeTab === 'blog') loadBlogPosts();

    return () => {
      if (interval) window.clearInterval(interval);
    };
  }, [activeTab]);

  const loadBlogPosts = async () => {
    setLoading(true);
    try {
      const data = await BlogService.getAll(1, 100);
      setBlogPosts(data.posts);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const data = await CategoryService.getAll();
      setCategories(data);
    } catch (err) {
      console.error(err);
    }
  };

  const loadProducts = async () => {
    setLoading(true);
    try {
      const data = await ProductService.getAll();
      setProducts(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await OrderService.getAll();
      setOrders(data);
    } catch (err) {
      console.error(err);
    } finally {
        setLoading(false);
    }
  };

  const loadSupportMessages = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const data = await SupportService.getAll();
      setSupportMessages(data);
    } catch (err) {
      console.error(err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const handleUpdateMessageStatus = async (id: number, status: string) => {
    try {
      await SupportService.updateStatus(id, status);
      setSupportMessages(supportMessages.map(msg => 
        msg.id === id ? { ...msg, status } : msg
      ));
    } catch (err) {
      console.error(err);
      alert('Помилка при оновленні статусу');
    }
  };

  const handleSendReply = async (id: number) => {
    const text = replyInput[id];
    if (!text?.trim()) return;
    try {
      await SupportService.reply(id, text, true);
      // Reload messages to get the updated replies list
      loadSupportMessages();
      setReplyInput({ ...replyInput, [id]: '' });
    } catch (err) {
      console.error(err);
      alert('Помилка при відправці відповіді');
    }
  };

  const [editingId, setEditingId] = useState<number | null>(null);

  const handleKitImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploadingKitImage(true);
      const res = await ProductService.uploadImage(file);
      setKitFormData(prev => ({ ...prev, imageUrl: res.url }));
    } catch (err) {
      console.error('Error uploading image', err);
      alert('Не вдалося завантажити зображення');
    } finally {
      setIsUploadingKitImage(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleBlogImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploadingImage(true);
      const res = await ProductService.uploadImage(file);
      setBlogFormData(prev => ({ ...prev, imageUrl: res.url }));
    } catch (err) {
      console.error('Error uploading blog image', err);
      alert('Не вдалося завантажити зображення');
    } finally {
      setIsUploadingImage(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleBlogSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (blogEditingId) {
        await BlogService.update(blogEditingId, blogFormData);
        setMessage('Новину оновлено!');
      } else {
        await BlogService.create(blogFormData);
        setMessage('Новину додано!');
      }
      setBlogFormData({ title: '', content: '', imageUrl: '' });
      setBlogEditingId(null);
      loadBlogPosts();
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error(err);
      setMessage('Помилка при збереженні новини');
    } finally {
      setLoading(false);
    }
  };

  const handleEditBlog = (post: BlogPost) => {
    setBlogFormData({
      title: post.title,
      content: post.content,
      imageUrl: post.imageUrl || ''
    });
    setBlogEditingId(post.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteBlog = async (id: number) => {
    if (!window.confirm('Ви впевнені, що хочете видалити цю новину?')) return;
    try {
      await BlogService.delete(id);
      loadBlogPosts();
      setMessage('Новину видалено');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error(err);
      setMessage('Помилка при видаленні новини');
    }
  };

  const renderBlog = () => (
    <div className="admin-section">
      <h2>Управління Блогом</h2>
      
      {message && <div className="admin-message">{message}</div>}

      <form onSubmit={handleBlogSave} className="admin-form" style={{ marginBottom: '40px' }}>
        <h3>{blogEditingId ? 'Редагувати новину' : 'Створити нову новину'}</h3>
        
        <div className="form-group">
          <label>Заголовок новини</label>
          <input 
            type="text" 
            value={blogFormData.title}
            onChange={e => setBlogFormData({ ...blogFormData, title: e.target.value })}
            placeholder="Введіть заголовок..."
            required
          />
        </div>

        <div className="form-group">
          <label>Текст новини</label>
          <div style={{ marginBottom: '5px', display: 'flex', gap: '10px' }}>
            <button 
              type="button" 
              className="btn-sm" 
              onClick={() => {
                const textarea = document.getElementById('blog-content-area') as HTMLTextAreaElement;
                if (!textarea) return;
                const start = textarea.selectionStart;
                const end = textarea.selectionEnd;
                const text = textarea.value;
                const before = text.substring(0, start);
                const selected = text.substring(start, end);
                const after = text.substring(end);
                const newText = before + '**' + (selected || 'текст') + '**' + after;
                setBlogFormData({ ...blogFormData, content: newText });
                // Reset focus and selection
                setTimeout(() => {
                  textarea.focus();
                  textarea.setSelectionRange(start + 2, end + 2);
                }, 10);
              }}
              style={{ backgroundColor: '#f0f0f0', border: '1px solid #ccc', padding: '4px 10px', fontWeight: 'bold' }}
            >
              B
            </button>
            <span style={{ fontSize: '0.8rem', color: '#888', alignSelf: 'center' }}>
              Підказка: використовуйте **текст** для жирного
            </span>
          </div>
          <textarea 
            id="blog-content-area"
            value={blogFormData.content}
            onChange={e => setBlogFormData({ ...blogFormData, content: e.target.value })}
            placeholder="Введіть основний текст новини..."
            required
            rows={10}
            style={{ whiteSpace: 'pre-wrap' }}
          />
        </div>

        <div className="form-group">
          <label>Баннер новини</label>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '10px' }}>
            <input 
              type="file" 
              accept="image/*" 
              onChange={handleBlogImageUpload}
              disabled={isUploadingImage}
            />
            {isUploadingImage && <span style={{ fontSize: '0.8rem', color: 'var(--color-primary)' }}>Завантаження...</span>}
          </div>
          {blogFormData.imageUrl && (
            <div style={{ position: 'relative', width: '200px' }}>
              <img 
                src={blogFormData.imageUrl.startsWith('/') ? `http://localhost:3000${blogFormData.imageUrl}` : blogFormData.imageUrl} 
                alt="Preview" 
                style={{ width: '100%', borderRadius: '4px' }} 
              />
              <button 
                type="button" 
                className="btn-sm" 
                style={{ position: 'absolute', top: '5px', right: '5px', backgroundColor: '#e74c3c', color: 'white' }}
                onClick={() => setBlogFormData({ ...blogFormData, imageUrl: '' })}
              >X</button>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {blogEditingId ? 'Оновити новину' : 'Опублікувати новину'}
          </button>
          {blogEditingId && (
            <button 
              type="button" 
              className="btn btn-outline" 
              onClick={() => {
                setBlogEditingId(null);
                setBlogFormData({ title: '', content: '', imageUrl: '' });
              }}
            >Скасувати</button>
          )}
        </div>
      </form>

      <div className="admin-table-container">
        <h3>Список новин</h3>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Дата</th>
              <th>Заголовок</th>
              <th>Дії</th>
            </tr>
          </thead>
          <tbody>
            {blogPosts.map(post => (
              <tr key={post.id}>
                <td>{new Date(post.createdAt).toLocaleDateString()}</td>
                <td style={{ fontWeight: '600' }}>{post.title}</td>
                <td>
                  <div className="action-buttons">
                    <button onClick={() => handleEditBlog(post)} className="action-btn edit" title="Редагувати">
                      <Edit size={16} />
                    </button>
                    <button onClick={() => handleDeleteBlog(post.id)} className="action-btn delete" title="Видалити">
                      <Trash2 size={16} />
                    </button>
                    <Link to={`/blog/${post.id}`} target="_blank" className="action-btn" title="Переглянути">
                      <List size={16} />
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
            {blogPosts.length === 0 && (
              <tr>
                <td colSpan={3} style={{ textAlign: 'center', padding: '30px', color: '#888' }}>Новин ще немає</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploadingImage(true);
      const res = await ProductService.uploadImage(file);
      setFormData(prev => ({ ...prev, imageUrl: res.url }));
    } catch (err) {
      console.error('Error uploading image', err);
      alert('Не вдалося завантажити зображення');
    } finally {
      setIsUploadingImage(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleGalleryImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploadingImage(true);
      const res = await ProductService.uploadImage(file);
      const newImages = [...formData.images];
      newImages[index] = res.url;
      setFormData(prev => ({ ...prev, images: newImages }));
    } catch (err) {
      console.error('Error uploading gallery image', err);
      alert('Не вдалося завантажити зображення');
    } finally {
      setIsUploadingImage(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Form submitted', formData);
    if (!formData.name || !formData.price || !formData.categoryId) {
      console.log('Validation failed');
      setMessage('Будь ласка, заповніть всі обов\'язкові поля');
      return;
    }

    setLoading(true);
    try {
      const productData = {
        name: formData.name,
        description: formData.description,
        price: Number(formData.price),
        oldPrice: formData.hasDiscount && formData.oldPrice ? Number(formData.oldPrice) : null,
        imageUrl: formData.imageUrl,
        modelUrl: formData.modelUrl || undefined,
        categoryId: Number(formData.categoryId),
        compatibleProductIds: formData.compatibleProductIds,
        characteristics: formData.characteristics.filter(c => c.name && c.value) as any,
        images: formData.images.filter(url => url.trim() !== ''),
        videoUrl: formData.videoUrl || undefined,
        sizes: formData.sizes.filter(s => s.name.trim() !== '')
      };

      if (editingId) {
        console.log('Updating product...', editingId);
        await ProductService.update(editingId, productData);
        setMessage('Товар успішно оновлено!');
      } else {
        console.log('Creating product...');
        await ProductService.create(productData);
        setMessage('Товар успішно додано!');
      }

      resetForm();
      if (activeTab === 'products') loadProducts(); // Refresh list if on products tab
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error(err);
      setMessage('Помилка при збереженні товару.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({ name: '', description: '', price: '', oldPrice: '', hasDiscount: false, imageUrl: '', modelUrl: '', categoryId: '', compatibleProductIds: [], characteristics: [], images: [], videoUrl: '', sizes: [] });
    setEditingId(null);
  };

  const resetKitForm = () => {
    setKitFormData({ name: '', description: '', price: '', imageUrl: '', categoryId: '', kitItemIds: [], videoUrl: '' });
    setEditingId(null);
  };

  const handleEditProduct = (product: Product) => {
    setFormData({
      name: product.name,
      description: product.description,
      price: String(product.price),
      oldPrice: product.oldPrice ? String(product.oldPrice) : '',
      hasDiscount: !!product.oldPrice,
      imageUrl: product.imageUrl,
      modelUrl: product.modelUrl || '',
      categoryId: String(product.categoryId),
      compatibleProductIds: product.compatibleProducts?.map(cp => cp.id) || [],
      characteristics: product.characteristics?.map(c => ({ name: c.name, value: c.value })) || [],
      images: product.images?.map(img => img.url) || [],
      videoUrl: product.videoUrl || '',
      sizes: product.sizes || []
    });
    setEditingId(product.id);
    setActiveTab('add');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setMessage(`Редагування товару: ${product.name}`);
  };

  const handleDeleteProduct = async (id: number) => {
    if (!window.confirm('Ви впевнені, що хочете видалити цей товар?')) return;
    try {
      await ProductService.delete(id);
      setProducts(products.filter(p => p.id !== id));
      setMessage('Товар видалено успішно');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error(err);
      setMessage('Помилка при видаленні товару');
    }
  };

  const handleModelUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploadingModel(true);
      const res = await ProductService.uploadModel(file);
      setFormData(prev => ({ ...prev, modelUrl: res.url }));
    } catch (err) {
      console.error('Error uploading 3D model', err);
      alert('Не вдалося завантажити 3D модель');
    } finally {
      setIsUploadingModel(false);
    }
  };

  const [isModalOpen, setIsModalOpen] = useState(false);

  const toggleCompatibleProduct = (productId: number) => {
    const currentIds = formData.compatibleProductIds;
    if (currentIds.includes(productId)) {
      setFormData({ ...formData, compatibleProductIds: currentIds.filter(id => id !== productId) });
    } else {
      setFormData({ ...formData, compatibleProductIds: [...currentIds, productId] });
    }
  };

  const renderCompatibleProductsModal = () => (
    <div className="modal-overlay" style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000,
      display: 'flex', justifyContent: 'center', alignItems: 'center'
    }}>
      <div className="modal-content" style={{
        backgroundColor: 'white', padding: '20px', borderRadius: '8px',
        width: '80%', maxWidth: '800px', maxHeight: '80%', overflowY: 'auto'
      }}>
        <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '20px'}}>
          <h3>Оберіть сумісні товари</h3>
          <button onClick={() => setIsModalOpen(false)} style={{background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer'}}>&times;</button>
        </div>
        
        <div className="products-grid" style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '15px'}}>
          {products.filter(p => p.id !== editingId).map(p => (
            <div key={p.id} 
                 onClick={() => toggleCompatibleProduct(p.id)}
                 style={{
                   border: formData.compatibleProductIds.includes(p.id) ? '2px solid var(--color-primary)' : '1px solid #ddd',
                   borderRadius: '8px', padding: '10px', cursor: 'pointer',
                   backgroundColor: formData.compatibleProductIds.includes(p.id) ? '#f0f9f0' : 'white',
                   transition: 'all 0.2s'
                 }}>
              <img src={p.imageUrl.startsWith('/') ? `http://localhost:3000${p.imageUrl}` : p.imageUrl} alt={p.name} style={{width: '100%', height: '120px', objectFit: 'contain', marginBottom: '10px'}} />
              <div style={{fontWeight: 'bold', fontSize: '0.9rem', marginBottom: '5px'}}>{p.name}</div>
              <div style={{color: '#666'}}>{Number(p.price).toFixed(2)} ₴</div>
              <div style={{marginTop: '10px', display: 'flex', alignItems: 'center', gap: '5px'}}>
                <input 
                  type="checkbox" 
                  checked={formData.compatibleProductIds.includes(p.id)} 
                  readOnly 
                  style={{width: '18px', height: '18px'}}
                />
                <span style={{fontSize: '0.85rem'}}>Обрати</span>
              </div>
            </div>
          ))}
        </div>
        
        <div style={{marginTop: '20px', textAlign: 'right'}}>
          <button className="btn" onClick={() => setIsModalOpen(false)}>Готово</button>
        </div>
      </div>
    </div>
  );

  const renderAddProduct = () => (
    <div className="admin-section">
      {isModalOpen && renderCompatibleProductsModal()}
      <h2>{editingId ? 'Редагувати товар' : 'Додати новий товар'}</h2>
      {message && <div className={`message ${message.includes('Помилка') ? 'error' : 'success'}`}>{message}</div>}
      <form onSubmit={handleCreateProduct} className="admin-form">
        {editingId && (
          <div style={{marginBottom: '10px'}}>
             <button type="button" onClick={resetForm} className="btn-sm" style={{backgroundColor: '#95a5a6', color: 'white'}}>
               Скасувати редагування
             </button>
          </div>
        )}
        <div className="form-group">
          <label>Назва товару</label>
          <input 
            type="text" 
            value={formData.name} 
            onChange={e => setFormData({...formData, name: e.target.value})} 
            required 
            placeholder="Наприклад: Тактичний рюкзак M4"
          />
        </div>
        
        <div className="form-row">
            <div style={{ flex: 1, marginBottom: '15px', padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '8px', border: '1px solid #eaeaea' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', cursor: 'pointer', marginBottom: formData.hasDiscount ? '15px' : '0' }}>
                <input 
                  type="checkbox" 
                  checked={formData.hasDiscount} 
                  onChange={e => setFormData({...formData, hasDiscount: e.target.checked})} 
                  style={{ width: '18px', height: '18px', accentColor: 'var(--color-primary)' }}
                />
                🏷️ Додати знижку (Акція)
              </label>

              {formData.hasDiscount ? (
                <div className="form-row" style={{ marginTop: '10px' }}>
                  <div className="form-group" style={{ flex: 1 }}>
                      <label>Звичайна ціна (стара крос-ціна ₴)</label>
                      <input 
                        type="number" 
                        value={formData.oldPrice} 
                        onChange={e => setFormData({...formData, oldPrice: e.target.value})} 
                        required={formData.hasDiscount} 
                        min="0"
                        placeholder="Наприклад: 1500"
                        style={{ color: '#888', textDecoration: 'line-through' }}
                      />
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                      <label>Акційна ціна (нова ₴) <span style={{color: '#e74c3c'}}>*</span></label>
                      <input 
                        type="number" 
                        value={formData.price} 
                        onChange={e => setFormData({...formData, price: e.target.value})} 
                        required 
                        min="0"
                        placeholder="Наприклад: 1200"
                        style={{ borderColor: '#e74c3c', backgroundColor: '#fff9f9' }}
                      />
                  </div>
                </div>
              ) : (
                <div className="form-group" style={{ marginTop: '10px' }}>
                    <label>Ціна (₴)</label>
                    <input 
                      type="number" 
                      value={formData.price} 
                      onChange={e => setFormData({...formData, price: e.target.value})} 
                      required 
                      min="0"
                      placeholder="0.00"
                    />
                </div>
              )}
            </div>

            <div className="form-group">
                <label>Категорія</label>
                <select 
                  value={formData.categoryId} 
                  onChange={e => setFormData({...formData, categoryId: e.target.value})} 
                  required
                >
                    <option value="">Оберіть категорію</option>
                    {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                </select>
            </div>
        </div>

        <div className="form-group" style={{ backgroundColor: '#fdfdfd', padding: '15px', borderRadius: '8px', border: '1px solid #ddd', marginBottom: '20px' }}>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '10px' }}>Розміри (Опціонально - Наприклад для взуття)</label>
          <div style={{ marginBottom: '10px' }}>
            {formData.sizes.map((size, index) => (
              <div key={index} style={{display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '10px'}}>
                <input 
                  type="text" 
                  placeholder="Розмір (напр. 38, 42.5, M)" 
                  value={size.name}
                  onChange={e => {
                    const newSizes = [...formData.sizes];
                    newSizes[index].name = e.target.value;
                    setFormData({...formData, sizes: newSizes});
                  }}
                  style={{ flex: 1, padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
                <label style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer', margin: 0, whiteSpace: 'nowrap' }}>
                  <input 
                    type="checkbox" 
                    checked={size.available}
                    onChange={e => {
                      const newSizes = [...formData.sizes];
                      newSizes[index].available = e.target.checked;
                      setFormData({...formData, sizes: newSizes});
                    }}
                    style={{ width: '18px', height: '18px', accentColor: 'var(--color-primary)' }}
                  />
                  В наявності
                </label>
                <button 
                  type="button" 
                  onClick={() => {
                    const newSizes = formData.sizes.filter((_, i) => i !== index);
                    setFormData({...formData, sizes: newSizes});
                  }}
                  className="btn-sm"
                  style={{backgroundColor: '#e74c3c', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '4px', cursor: 'pointer'}}
                >
                  &times;
                </button>
              </div>
            ))}
          </div>
          <button 
            type="button" 
            className="btn-sm" 
            style={{backgroundColor: '#000', color: 'white', border: 'none', padding: '10px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold'}}
            onClick={() => setFormData({...formData, sizes: [...formData.sizes, {name: '', available: true}]})}
          >
            + Додати розмір
          </button>
        </div>

        <div className="form-group" style={{ backgroundColor: '#f8f9fa', padding: '15px', borderRadius: '8px', border: '1px solid #ddd' }}>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '10px' }}>Головне Фото</label>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '10px' }}>
            <input 
              type="file" 
              accept="image/*" 
              onChange={handleImageUpload} 
              disabled={isUploadingImage}
            />
            {isUploadingImage && <span style={{ color: 'var(--color-primary)', fontSize: '0.9rem' }}>Завантаження...</span>}
          </div>
          {formData.imageUrl && (
            <div style={{ marginTop: '5px', fontSize: '0.85rem', color: 'green', wordBreak: 'break-all', marginBottom: '10px' }}>
              ✓ Завантажено або вказано: {formData.imageUrl}
            </div>
          )}
          <input
            type="text"
            value={formData.imageUrl}
            onChange={e => setFormData({...formData, imageUrl: e.target.value})}
            required
            placeholder="Або вставте посилання на зображення (URL)..."
          />
        </div>

        <div className="form-group">
          <label>Додаткові Фото (Галерея)</label>
          {formData.images.map((url, index) => (
            <div key={index} style={{ marginBottom: '15px', padding: '10px', backgroundColor: '#f9f9f9', borderRadius: '8px', border: '1px solid #eee' }}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '8px' }}>
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={(e) => handleGalleryImageUpload(e, index)} 
                  disabled={isUploadingImage}
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  onClick={() => {
                    const newImages = formData.images.filter((_, i) => i !== index);
                    setFormData({...formData, images: newImages});
                  }}
                  className="btn-sm"
                  style={{backgroundColor: '#e74c3c', color: 'white', whiteSpace: 'nowrap'}}
                >
                  Видалити
                </button>
              </div>
              <input
                type="text"
                placeholder="Або URL додаткового фото"
                value={url}
                onChange={e => {
                  const newImages = [...formData.images];
                  newImages[index] = e.target.value;
                  setFormData({...formData, images: newImages});
                }}
              />
            </div>
          ))}
          <button
            type="button"
            className="btn-sm"
            style={{backgroundColor: 'var(--color-secondary)'}}
            onClick={() => setFormData({...formData, images: [...formData.images, '']})}
          >
            + Додати ще фото
          </button>
        </div>

        <div className="form-group" style={{ backgroundColor: '#f8f9fa', padding: '15px', borderRadius: '8px', border: '1px solid #ddd' }}>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '10px' }}>3D Модель (.glb)</label>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <input 
              type="file" 
              accept=".glb" 
              onChange={handleModelUpload} 
              disabled={isUploadingModel}
            />
            {isUploadingModel && <span style={{ color: 'var(--color-primary)', fontSize: '0.9rem' }}>Завантаження...</span>}
          </div>
          {formData.modelUrl && (
            <div style={{ marginTop: '10px', fontSize: '0.85rem', color: 'green', wordBreak: 'break-all' }}>
              ✓ Завантажено: {formData.modelUrl}
            </div>
          )}
        </div>

        <div className="form-group">
          <label>Характеристики</label>
          {formData.characteristics.map((char, index) => (
            <div key={index} style={{display: 'flex', gap: '10px', marginBottom: '10px'}}>
              <input 
                type="text" 
                placeholder="Назва (напр. Вага)" 
                value={char.name}
                onChange={e => {
                  const newChars = [...formData.characteristics];
                  newChars[index].name = e.target.value;
                  setFormData({...formData, characteristics: newChars});
                }}
              />
              <input 
                type="text" 
                placeholder="Значення (напр. 1.5 кг)" 
                value={char.value}
                onChange={e => {
                  const newChars = [...formData.characteristics];
                  newChars[index].value = e.target.value;
                  setFormData({...formData, characteristics: newChars});
                }}
              />
              <button 
                type="button" 
                onClick={() => {
                  const newChars = formData.characteristics.filter((_, i) => i !== index);
                  setFormData({...formData, characteristics: newChars});
                }}
                className="btn-sm"
                style={{backgroundColor: '#e74c3c', color: 'white'}}
              >
                X
              </button>
            </div>
          ))}
          <button 
            type="button" 
            className="btn-sm" 
            style={{backgroundColor: 'var(--color-secondary)'}}
            onClick={() => setFormData({...formData, characteristics: [...formData.characteristics, {name: '', value: ''}]})}
          >
            + Додати характеристику
          </button>
        </div>

        <div className="form-group">
          <label>Опис</label>
          <textarea 
            value={formData.description} 
            onChange={e => setFormData({...formData, description: e.target.value})} 
            required 
            placeholder="Детальний опис товару..."
          />
        </div>

        <div className="form-group">
          <label>Відео на товар (YouTube URL)</label>
          <input
            type="url"
            value={formData.videoUrl}
            onChange={e => setFormData({...formData, videoUrl: e.target.value})}
            placeholder="https://www.youtube.com/watch?v=..."
          />
        </div>

        <div className="form-group">
          <label>Сумісні товари (Конфігуратор)</label>
          
          <button 
            type="button" 
            className="btn-sm" 
            style={{
              backgroundColor: 'var(--color-accent)', 
              color: 'white',
              marginBottom: '15px', 
              width: 'auto', 
              padding: '6px 12px',
              fontSize: '0.85rem',
              fontWeight: 500
            }}
            onClick={() => setIsModalOpen(true)}
          >
            + Обрати сумісні товари
          </button>

          {formData.compatibleProductIds.length > 0 && (
            <div className="selected-products-list" style={{display: 'flex', flexWrap: 'wrap', gap: '10px'}}>
              {products
                .filter(p => formData.compatibleProductIds.includes(p.id))
                .map(p => (
                  <div key={p.id} style={{
                    display: 'flex', alignItems: 'center', gap: '10px', 
                    padding: '8px 12px', border: '1px solid #ddd', borderRadius: '20px',
                    backgroundColor: 'white'
                  }}>
                    <img src={p.imageUrl?.startsWith('/') ? `http://localhost:3000${p.imageUrl}` : p.imageUrl} alt={p.name} style={{width: '30px', height: '30px', objectFit: 'cover', borderRadius: '50%'}} />
                    <span style={{fontSize: '0.9rem'}}>{p.name}</span>
                    <button 
                      type="button"
                      onClick={() => toggleCompatibleProduct(p.id)}
                      style={{border: 'none', background: 'none', cursor: 'pointer', color: '#e74c3c', fontWeight: 'bold'}}
                    >
                      &times;
                    </button>
                  </div>
                ))
              }
            </div>
          )}
        </div>

        <button type="submit">
          {loading ? 'Збереження...' : (editingId ? 'Зберегти зміни' : 'Додати Товар')}
        </button>
      </form>
    </div>
  );

  const handleCopyProduct = (product: Product) => {
    setFormData({
      name: `${product.name} (Копія)`,
      description: product.description,
      price: String(product.price),
      oldPrice: product.oldPrice ? String(product.oldPrice) : '',
      hasDiscount: !!product.oldPrice,
      imageUrl: product.imageUrl,
      modelUrl: product.modelUrl || '',
      categoryId: String(product.categoryId),
      compatibleProductIds: product.compatibleProducts?.map(cp => cp.id) || [],
      characteristics: product.characteristics?.map(c => ({ name: c.name, value: c.value })) || [],
      images: product.images?.map(img => img.url) || [],
      videoUrl: product.videoUrl || '',
      sizes: product.sizes || []
    });
    setEditingId(null); // Ensure we are NOT in edit mode
    setActiveTab('add');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setMessage(`Дані товару "${product.name}" скопійовано у форму!`);
  };

  const renderProductList = () => {
    // Filter and sort products
    const processedProducts = products
      .filter(p => !p.isKit)
      .filter(p => (p.name || '').toLowerCase().includes(productSearch.toLowerCase()) || p.id.toString() === productSearch)
      .sort((a, b) => {
        // Assuming higher ID means newer if there is no createdAt timestamp
        if (productSort === 'newest') return b.id - a.id;
        return a.id - b.id;
      });

    return (
      <div className="admin-section">
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'}}>
              <h2 style={{margin: 0}}>Номенклатура ({processedProducts.length} зі {products.length})</h2>
              
              <div style={{display: 'flex', gap: '15px'}}>
                  <div className="form-group" style={{marginBottom: 0}}>
                      <div className="input-with-icon">
                          <Search size={18} style={{position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#888'}} />
                          <input 
                              type="text" 
                              className="form-control" 
                              placeholder="Пошук номенклатури..." 
                              value={productSearch}
                              onChange={(e) => setProductSearch(e.target.value)}
                              style={{paddingLeft: '35px', width: '250px'}}
                          />
                      </div>
                  </div>
                  
                  <div className="form-group" style={{marginBottom: 0}}>
                      <select 
                          className="form-control" 
                          value={productSort}
                          onChange={(e) => setProductSort(e.target.value as 'newest' | 'oldest')}
                      >
                          <option value="newest">Спочатку нові</option>
                          <option value="oldest">Спочатку старі</option>
                      </select>
                  </div>
              </div>
          </div>
          
          {loading ? <p>Завантаження...</p> : (
              <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Назва</th>
                            <th>Ціна</th>
                            <th>Категорія</th>
                            <th>Дії</th>
                        </tr>
                    </thead>
                    <tbody>
                        {processedProducts.length > 0 ? processedProducts.map(p => (
                            <tr key={p.id}>
                                <td>#{p.id}</td>
                                <td><strong>{p.name}</strong></td>
                                <td>{Number(p.price).toFixed(2)} ₴</td>
                                <td>{p.category?.name || '-'}</td>
                                <td>
                                    <button className="btn-sm" onClick={() => handleCopyProduct(p)} title="Копіювати"><Copy size={16}/></button>
                                    <button className="btn-sm" onClick={() => handleEditProduct(p)} title="Редагувати"><Edit size={16}/></button>
                                    <button className="btn-sm btn-accent" onClick={() => handleDeleteProduct(p.id)} title="Видалити"><Trash2 size={16}/></button>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan={5} style={{textAlign: 'center', padding: '20px'}}>Нічого не знайдено за вашим запитом</td>
                            </tr>
                        )}
                    </tbody>
                </table>
              </div>
          )}
      </div>
    );
  };

  const handleCreateKit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!kitFormData.name || kitFormData.kitItemIds.length === 0) {
      setMessage('Введіть назву та оберіть хоча б один товар');
      return;
    }
    
    // Auto-assign to the first available category if it doesn't have one (DB requires a category)
    const assignedCategoryId = kitFormData.categoryId ? Number(kitFormData.categoryId) : (categories.length > 0 ? categories[0].id : 1);

    setLoading(true);
    try {
      let aggregatedImages: string[] = [];
      let aggregatedChars: {name: string, value: string}[] = [];
      let computedPrice = 0;

      // Add custom kit image as first if provided
      if (kitFormData.imageUrl) {
        aggregatedImages.push(kitFormData.imageUrl);
      }

      const selectedProducts = products.filter(p => kitFormData.kitItemIds.includes(p.id));
      
      selectedProducts.forEach(p => {
        if (p.imageUrl && p.imageUrl !== kitFormData.imageUrl) aggregatedImages.push(p.imageUrl);
        if (p.images) p.images.forEach(img => {
            if (img.url !== kitFormData.imageUrl) aggregatedImages.push(img.url);
        });
        if (p.characteristics && p.characteristics.length > 0) {
          // Insert a special "section header" characteristic for this product
          aggregatedChars.push({ 
            name: p.name, 
            value: '__SECTION_HEADER__' 
          });
          // Add all its characteristics
          p.characteristics.forEach(c => aggregatedChars.push({ 
            name: c.name, 
            value: c.value 
          }));
        }
        computedPrice += Number(p.price) || 0;
      });

      // Deduplicate images
      aggregatedImages = [...new Set(aggregatedImages)];

      // For kit characteristics, we keep them as they are ordered (per product blocks)
      const uniqueChars = aggregatedChars;

      const mainImage = aggregatedImages.length > 0 ? aggregatedImages[0] : '';
      const extraImages = aggregatedImages.slice(1);

      const finalPrice = kitFormData.price !== '' ? Number(kitFormData.price) : computedPrice;

      const productData: any = {
        name: kitFormData.name,
        description: kitFormData.description,
        price: String(finalPrice),
        imageUrl: mainImage,
        categoryId: assignedCategoryId,
        isKit: true,
        kitItemIds: kitFormData.kitItemIds,
        characteristics: uniqueChars,
        images: extraImages,
        videoUrl: kitFormData.videoUrl || undefined,
        compatibleProductIds: []
      };

      if (editingId) {
        await ProductService.update(editingId, productData);
        setMessage('Комплект успішно оновлено!');
      } else {
        await ProductService.create(productData);
        setMessage('Комплект успішно додано!');
      }

      resetKitForm();
      loadProducts();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error(err);
      setMessage('Помилка при збереженні комплекту.');
    } finally {
      setLoading(false);
    }
  };

  const handleEditKit = (kit: Product) => {
    setKitFormData({
      name: kit.name,
      description: kit.description,
      price: String(kit.price),
      imageUrl: kit.imageUrl || '',
      categoryId: String(kit.categoryId),
      kitItemIds: kit.kitItems?.map(k => k.id) || [],
      videoUrl: kit.videoUrl || ''
    });
    setEditingId(kit.id);
    setActiveTab('kits');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setMessage(`Редагування комплекту: ${kit.name}`);
  };

  const toggleKitItem = (productId: number) => {
    setKitFormData(prev => ({
      ...prev,
      kitItemIds: prev.kitItemIds.includes(productId) 
        ? prev.kitItemIds.filter(id => id !== productId)
        : [...prev.kitItemIds, productId]
    }));
  };

  const renderKits = () => {
    const processedKits = products.filter(p => p.isKit);
    // Filter regular products by search term or ID
    const regularProducts = products.filter(p => !p.isKit)
      .filter(p => {
          if (!p) return false;
          const searchLower = (kitProductSearch || '').toLowerCase();
          const nameMatch = (p.name || '').toLowerCase().includes(searchLower);
          const idMatch = p.id ? p.id.toString() === kitProductSearch : false;
          return nameMatch || idMatch;
      });

    return (
      <div className="admin-section">
        <h2>{editingId ? 'Редагувати Комплект' : 'Створити Комплект'}</h2>
        {message && <div className={`message ${message.includes('Помилка') ? 'error' : 'success'}`}>{message}</div>}
        
        <form onSubmit={handleCreateKit} className="admin-form">
          <div className="form-group">
            <label>Назва комплекту *</label>
            <input 
              type="text" 
              value={kitFormData.name} 
              onChange={e => setKitFormData({...kitFormData, name: e.target.value})} 
              required 
            />
          </div>
          <div className="form-group">
            <label>Опис комплекту (необов'язково)</label>
            <textarea 
              value={kitFormData.description} 
              onChange={e => setKitFormData({...kitFormData, description: e.target.value})} 
              rows={3}
            />
          </div>

          <div className="form-group">
            <label>Відео на комплект (YouTube URL)</label>
            <input
              type="url"
              value={kitFormData.videoUrl}
              onChange={e => setKitFormData({...kitFormData, videoUrl: e.target.value})}
              placeholder="https://www.youtube.com/watch?v=..."
            />
          </div>
          <div className="form-group">
            <label>Головне фото комплекту</label>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '10px' }}>
              <input 
                type="file" 
                accept="image/jpeg,image/png,image/webp,image/gif" 
                onChange={handleKitImageUpload} 
                disabled={isUploadingKitImage}
              />
              {isUploadingKitImage && <span style={{ color: 'var(--color-primary)', fontSize: '0.9rem' }}>Завантаження...</span>}
            </div>
            {kitFormData.imageUrl && (
              <div style={{ marginTop: '5px', fontSize: '0.85rem', color: 'green', wordBreak: 'break-all', marginBottom: '10px' }}>
                ✓ Завантажено або вказано: {kitFormData.imageUrl}
              </div>
            )}
            <input 
              type="text" 
              value={kitFormData.imageUrl} 
              onChange={e => setKitFormData({...kitFormData, imageUrl: e.target.value})} 
              placeholder="Або вставте посилання на зображення (URL)..."
            />
          </div>
          <div className="form-group">
            <label>Загальна ціна (залиште пустим, щоб вирахувати автоматично як суму товарів)</label>
            <input 
              type="number" 
              value={kitFormData.price} 
              onChange={e => setKitFormData({...kitFormData, price: e.target.value})} 
              min="0"
              step="0.01"
              placeholder="Вираховується автоматично..."
            />
            <div style={{ marginTop: '8px', fontSize: '0.95rem', fontWeight: 'bold', color: 'var(--color-primary)' }}>
              Автоматична сума: {products
                .filter(p => kitFormData.kitItemIds.includes(p.id))
                .reduce((sum, p) => sum + (Number(p.price) || 0), 0)
                .toFixed(2)} ₴
            </div>
          </div>

          <div className="form-group">
            <label>Оберіть товари, які входять до комплекту *</label>
            <div className="input-with-icon" style={{ marginBottom: '10px' }}>
                <Search size={18} style={{position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#888'}} />
                <input 
                    type="text" 
                    className="form-control" 
                    placeholder="Пошук товарів за назвою або ID..." 
                    value={kitProductSearch}
                    onChange={(e) => setKitProductSearch(e.target.value)}
                    style={{paddingLeft: '35px'}}
                />
            </div>
            <div style={{
              maxHeight: '300px', 
              overflowY: 'auto', 
              border: '1px solid #ddd', 
              padding: '10px', 
              borderRadius: 'var(--border-radius)',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '10px'
            }}>
              {regularProducts.map(p => (
                <label key={p.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '5px', backgroundColor: '#f9f9f9', borderRadius: '4px' }}>
                  <input 
                    type="checkbox" 
                    checked={kitFormData.kitItemIds.includes(p.id)}
                    onChange={() => toggleKitItem(p.id)}
                    style={{ width: '18px', height: '18px' }}
                  />
                  <img src={p.imageUrl?.startsWith('/') ? `http://localhost:3000${p.imageUrl}` : p.imageUrl} alt={p.name} style={{ width: '30px', height: '30px', objectFit: 'cover', borderRadius: '4px' }} />
                  <span style={{ fontSize: '0.9rem' }}>{p.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="submit" className="btn-primary">
              {editingId ? 'Зберегти зміни' : 'Створити Комплект'}
            </button>
            {editingId && (
              <>
                <button type="button" onClick={resetKitForm} className="btn-accent" style={{backgroundColor: '#888'}}>
                  Скасувати
                </button>
                <button 
                  type="button" 
                  onClick={() => {
                    handleDeleteProduct(editingId);
                    resetKitForm();
                  }} 
                  className="btn-accent" 
                  style={{backgroundColor: '#e74c3c'}}
                >
                  Видалити комплект
                </button>
              </>
            )}
          </div>
        </form>

        <h3 style={{marginTop: '40px', marginBottom: '20px'}}>Всі Комплекти ({processedKits.length})</h3>
        <div className="admin-table-container">
          <table className="admin-table">
              <thead>
                  <tr>
                      <th>Назва</th>
                      <th>Ціна</th>
                      <th>К-сть товарів</th>
                      <th>Дії</th>
                  </tr>
              </thead>
              <tbody>
                  {processedKits.length > 0 ? processedKits.map(p => (
                      <tr key={p.id}>
                          <td><strong>{p.name}</strong></td>
                          <td>{Number(p.price).toFixed(2)} ₴</td>
                          <td>{p.kitItems?.length || 0}</td>
                          <td>
                              <button className="btn-sm" onClick={() => handleEditKit(p)} title="Редагувати"><Edit size={16}/></button>
                              <button className="btn-sm btn-accent" onClick={() => handleDeleteProduct(p.id)} title="Видалити"><Trash2 size={16}/></button>
                          </td>
                      </tr>
                  )) : (
                      <tr>
                          <td colSpan={4} style={{textAlign: 'center', padding: '20px'}}>Ще немає жодного комплекту</td>
                      </tr>
                  )}
              </tbody>
          </table>
        </div>
      </div>
    );
  };

  const handleStatusChange = async (orderId: number, newStatus: string) => {
    try {
      await OrderService.updateStatus(orderId, newStatus);
      setOrders(prevOrders => 
        prevOrders.map(o => o.id === orderId ? { ...o, status: newStatus as Order['status'] } : o)
      );
    } catch (error) {
      console.error('Error updating order status:', error);
      alert('Помилка при оновленні статусу замовлення');
    }
  };

  const renderOrders = () => (
    <div className="admin-section orders-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Замовлення <span style={{ backgroundColor: 'var(--color-primary)', color: 'white', padding: '2px 10px', borderRadius: '12px', fontSize: '1rem', verticalAlign: 'middle', marginLeft: '10px' }}>{orders.length}</span></h2>
      </div>
      
      {loading ? <p>Завантаження...</p> : (
        <div className="orders-grid" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {orders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', backgroundColor: '#f9f9f9', borderRadius: '12px', color: '#888' }}>
              Немає замовлень
            </div>
          ) : (
            orders.map(order => (
              <div key={order.id} style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
                border: '1px solid #eaeaea',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column'
              }}>
                {/* Header */}
                <div style={{ 
                  backgroundColor: '#f8f9fa', 
                  padding: '15px 20px', 
                  borderBottom: '1px solid #eaeaea',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '15px'
                }}>
                  <div>
                    <span style={{ fontWeight: 'bold', fontSize: '1.2rem', marginRight: '15px' }}>#{order.id}</span>
                    <span style={{ color: '#666', fontSize: '0.9rem' }}>
                      {new Date(order.createdAt).toLocaleDateString()} {new Date(order.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <span style={{ fontWeight: 'bold', fontSize: '1.3rem', color: '#333' }}>
                      {Number(order.total).toFixed(2)} ₴
                    </span>
                    <select
                      value={order.status || 'PENDING'}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      style={{
                        padding: '6px 12px', 
                        borderRadius: '20px', 
                        fontSize: '0.85rem',
                        border: '1px solid #ccc',
                        backgroundColor: 'white',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                        outline: 'none',
                        color: 'var(--color-primary)'
                      }}
                    >
                      <option value="PENDING">Нове (Очікує)</option>
                      <option value="PROCESSING">Підтверджено (В обробці)</option>
                      <option value="SHIPPED">Відправлено</option>
                      <option value="DELIVERED">Завершено (Доставлено)</option>
                      <option value="CANCELLED">Скасовано</option>
                    </select>
                  </div>
                </div>

                {/* Body */}
                <div style={{ padding: '20px', display: 'flex', gap: '30px', flexWrap: 'wrap' }}>
                  
                  {/* Customer Info */}
                  <div style={{ flex: '1 1 300px' }}>
                    <h4 style={{ marginBottom: '15px', color: '#555', borderBottom: '2px solid #f0f0f0', paddingBottom: '8px' }}>Клієнт та Доставка</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                         <User size={18} color="#8c8672" />
                         <span style={{ fontWeight: '500' }}>{order.firstName} {order.lastName}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                         <Phone size={18} color="#8c8672" />
                         <a href={`tel:${order.phone}`} style={{ color: 'var(--color-primary)', textDecoration: 'none' }}>{order.phone}</a>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginTop: '5px' }}>
                         <Truck size={18} color="#8c8672" style={{ marginTop: '2px' }} />
                         <div>
                           <div style={{ fontWeight: '500' }}>
                              {order.deliveryMethod === 'nova_poshta_dept' && 'Нова Пошта (Відділення)'}
                              {order.deliveryMethod === 'nova_poshta_courier' && 'Нова Пошта (Кур\'єр)'}
                              {order.deliveryMethod === 'ukrposhta' && 'Укрпошта'}
                              {order.deliveryMethod === 'rozetka' && 'Rozetka'}
                           </div>
                           <div style={{ color: '#666', fontSize: '0.9rem', marginTop: '2px' }}>{order.city}, {order.warehouse}</div>
                         </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '5px' }}>
                         <CreditCard size={18} color="#8c8672" />
                         <span style={{ color: '#555', fontStyle: 'italic', fontSize: '0.9rem' }}>
                           {order.paymentMethod === 'cod' ? 'Оплата при отриманні' : 'Оплачено карткою'}
                         </span>
                      </div>
                    </div>
                  </div>

                  {/* Items */}
                  <div style={{ flex: '2 1 400px' }}>
                    <h4 style={{ marginBottom: '15px', color: '#555', borderBottom: '2px solid #f0f0f0', paddingBottom: '8px' }}>Кошик замовлення</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {order.items?.map(item => (
                        <div key={item.id} style={{
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '15px', 
                          backgroundColor: '#fdfdfd', 
                          border: '1px solid #f0f0f0', 
                          padding: '10px', 
                          borderRadius: '8px'
                        }}>
                          <div style={{
                            width: '50px', 
                            height: '50px', 
                            borderRadius: '6px', 
                            overflow: 'hidden', 
                            backgroundColor: '#eee',
                            flexShrink: 0,
                            border: '1px solid #ddd'
                          }}>
                            {item.product?.imageUrl ? (
                               <img src={item.product.imageUrl.startsWith('http') ? item.product.imageUrl : (item.product.imageUrl.startsWith('/') ? `http://localhost:3000${item.product.imageUrl}` : `http://localhost:3000/${item.product.imageUrl}`)} alt={item.product.name} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                             ) : (
                               <div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem', color: '#aaa'}}>No Img</div>
                             )}
                          </div>
                          <div style={{ flex: 1, overflow: 'hidden' }}>
                            <div style={{ fontWeight: '600', fontSize: '0.95rem', marginBottom: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={item.product?.name}>
                              {item.product?.name || 'Видалений товар'}
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#666', fontSize: '0.9rem' }}>
                              <span>Кіл-ть: <strong>{item.quantity}</strong></span>
                              <span>{Number(item.price).toFixed(2)} ₴ / шт</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );

  const [newCategoryName, setNewCategoryName] = useState('');

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
        await CategoryService.create(newCategoryName);
        setMessage('Категорію успішно створено!');
        setNewCategoryName('');
        loadCategories(); // Refresh list
    } catch (err: any) {
        console.error('Create Category Error:', err);
        console.error('Response data:', err.response?.data);
        console.error('Response status:', err.response?.status);
        setMessage(`Помилка: ${err.response?.data?.message || err.message}`);
    } finally {
        setLoading(false);
    }
  };

  const handleDeleteCategory = async (id: number) => {
    if (!window.confirm('Ви впевнені, що хочете видалити цю категорію?')) return;
    try {
        await CategoryService.delete(id);
        setMessage('Категорію видалено!');
        loadCategories();
    } catch (err: any) {
        console.error(err);
        setMessage(`Помилка видалення: ${err.message}`);
    }
  };

  const renderAddCategory = () => (
    <div className="admin-section">
        <h2>Додати Категорію</h2>
        {message && <div className={`message ${message.includes('Помилка') ? 'error' : 'success'}`}>{message}</div>}
        
        <form onSubmit={handleCreateCategory} className="admin-form">
            <div className="form-group">
                <label>Назва категорії</label>
                <input 
                    type="text" 
                    value={newCategoryName} 
                    onChange={(e) => setNewCategoryName(e.target.value)} 
                    placeholder="Наприклад: Взуття"
                    required
                />
            </div>
            <button type="submit">Створити Категорію</button>
        </form>

        <h3 style={{marginTop: '40px', marginBottom: '20px'}}>Існуючі категорії</h3>
        <ul style={{listStyle: 'none', padding: 0}}>
            {categories.map(cat => (
                <li key={cat.id} style={{
                    padding: '10px 15px', 
                    borderBottom: '1px solid #eee', 
                    display: 'flex', 
                    justifyContent: 'space-between',
                    alignItems: 'center'
                }}>
                    <span>{cat.name}</span>
                    <div style={{display: 'flex', gap: '10px', alignItems: 'center'}}>
                        <span style={{color: '#888', fontSize: '0.8rem'}}>ID: {cat.id}</span>
                        <button 
                            onClick={() => handleDeleteCategory(cat.id)}
                            className="btn-sm"
                            style={{backgroundColor: '#e74c3c', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer'}}
                        >
                            Видалити
                        </button>
                    </div>
                </li>
            ))}
        </ul>
    </div>
  );

  const renderSupportMessages = () => (
    <div className="admin-section">
      <h2>Звернення клієнтів ({supportMessages.length})</h2>
      {loading ? <p>Завантаження...</p> : (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Дата</th>
                <th>Контактні Дані</th>
                <th>Повідомлення</th>
                <th>Статус</th>
                <th>Дії</th>
              </tr>
            </thead>
            <tbody>
              {supportMessages.map(msg => (
                <tr key={msg.id} style={{verticalAlign: 'top', backgroundColor: msg.status === 'NEW' ? '#f0f9ff' : 'transparent'}}>
                  <td style={{width: '120px'}}>
                    <div style={{fontSize: '0.85rem'}}>{new Date(msg.createdAt!).toLocaleDateString()}</div>
                    <div style={{fontSize: '0.75rem', color: '#888'}}>{new Date(msg.createdAt!).toLocaleTimeString()}</div>
                  </td>
                  <td style={{width: '200px'}}>
                    <div style={{fontWeight: 'bold'}}>{msg.name || 'Анонім'}</div>
                    <div style={{color: 'var(--color-primary)'}}>{msg.contact}</div>
                  </td>
                  <td>
                    <div style={{
                      backgroundColor: '#f5f7f9', 
                      padding: '10px', 
                      borderRadius: '8px', 
                      fontSize: '0.9rem',
                      maxHeight: '300px',
                      overflowY: 'auto',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px'
                    }}>
                      <div style={{ alignSelf: 'flex-start', backgroundColor: '#e2e8f0', padding: '6px 10px', borderRadius: '8px 8px 8px 0', maxWidth: '85%' }}>
                        <strong>Клієнт: </strong>{msg.message}
                      </div>
                      
                      {msg.replies?.map((reply, idx) => (
                        <div key={idx} style={{ 
                          alignSelf: reply.isAdmin ? 'flex-end' : 'flex-start', 
                          backgroundColor: reply.isAdmin ? '#ffedd5' : '#e2e8f0', // Orange tint for admin
                          border: reply.isAdmin ? '1px solid #fed7aa' : 'none',
                          padding: '6px 10px', 
                          borderRadius: reply.isAdmin ? '8px 8px 0 8px' : '8px 8px 8px 0', 
                          maxWidth: '85%' 
                        }}>
                          <strong>{reply.isAdmin ? 'Ви' : 'Клієнт'}: </strong>
                          {reply.message}
                        </div>
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: '5px', marginTop: '10px' }}>
                      <input 
                        type="text" 
                        placeholder="Написати відповідь..." 
                        style={{ flex: 1, padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
                        value={replyInput[msg.id!] || ''}
                        onChange={(e) => setReplyInput({ ...replyInput, [msg.id!]: e.target.value })}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleSendReply(msg.id!);
                          }
                        }}
                      />
                      <button 
                         className="btn-sm" 
                         style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}
                         onClick={() => handleSendReply(msg.id!)}
                      >Відповісти</button>
                    </div>
                  </td>
                  <td style={{width: '120px'}}>
                    <span style={{
                      display: 'inline-block',
                      padding: '4px 8px',
                      borderRadius: '12px',
                      fontSize: '0.8rem',
                      fontWeight: 'bold',
                      backgroundColor: msg.status === 'NEW' ? '#ffecd9' : msg.status === 'READ' ? '#e1f5fe' : '#e8f5e9',
                      color: msg.status === 'NEW' ? '#e67e22' : msg.status === 'READ' ? '#039be5' : '#2e7d32'
                    }}>
                      {msg.status === 'NEW' ? 'НОВЕ' : msg.status === 'READ' ? 'ПРОЧИТАНО' : 'ВИРІШЕНО'}
                    </span>
                  </td>
                  <td style={{width: '150px'}}>
                    <select 
                      value={msg.status}
                      onChange={(e) => handleUpdateMessageStatus(msg.id!, e.target.value)}
                      style={{padding: '5px', borderRadius: '4px', border: '1px solid #ddd'}}
                    >
                      <option value="NEW">Нове</option>
                      <option value="READ">Прочитано</option>
                      <option value="RESOLVED">Вирішено</option>
                    </select>
                  </td>
                </tr>
              ))}
              {supportMessages.length === 0 && (
                <tr>
                  <td colSpan={5} style={{textAlign: 'center', padding: '30px', color: '#888'}}>Немає жодного звернення</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  return (
    <div className="container admin-container">
      <div className="admin-layout">
        <aside className="admin-sidebar">
            <h3>Адмін Панель</h3>
            <nav className="admin-nav">
                <button 
                    className={`admin-nav-btn ${activeTab === 'add' ? 'active' : ''}`}
                    onClick={() => setActiveTab('add')}
                >
                    <PlusCircle size={20} />
                    Додати товар
                </button>
                <button 
                    className={`admin-nav-btn ${activeTab === 'categories' ? 'active' : ''}`}
                    onClick={() => setActiveTab('categories')}
                >
                    <List size={20} />
                    Категорії
                </button>
                <button 
                    className={`admin-nav-btn ${activeTab === 'products' ? 'active' : ''}`}
                    onClick={() => setActiveTab('products')}
                >
                    <List size={20} />
                    Номенклатура
                </button>
                <button 
                    className={`admin-nav-btn ${activeTab === 'orders' ? 'active' : ''}`}
                    onClick={() => setActiveTab('orders')}
                >
                    <Package size={20} />
                    Замовлення
                </button>
                <button 
                    className={`admin-nav-btn ${activeTab === 'support' ? 'active' : ''}`}
                    onClick={() => setActiveTab('support')}
                >
                    <MessageSquare size={20} />
                    Звернення
                </button>
                <button 
                    className={`admin-nav-btn ${activeTab === 'kits' ? 'active' : ''}`}
                    onClick={() => setActiveTab('kits')}
                >
                    <Package size={20} />
                    Комплекти
                </button>
                <button 
                    className={`admin-nav-btn ${activeTab === 'blog' ? 'active' : ''}`}
                    onClick={() => setActiveTab('blog')}
                >
                    <FileText size={20} />
                    Блог
                </button>
            </nav>
        </aside>

        <main className="admin-content">
            {activeTab === 'add' && renderAddProduct()}
            {activeTab === 'categories' && renderAddCategory()}
            {activeTab === 'products' && renderProductList()}
            {activeTab === 'orders' && renderOrders()}
            {activeTab === 'support' && renderSupportMessages()}
            {activeTab === 'kits' && renderKits()}
            {activeTab === 'blog' && renderBlog()}
        </main>
      </div>
    </div>
  );
};

export default AdminPage;
