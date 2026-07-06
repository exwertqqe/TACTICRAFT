import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BlogService } from '../../services/blog.service';
import type { BlogPost } from '../../types';
import ReactMarkdown from 'react-markdown';
import './BlogPage.css';

const BlogPage: React.FC = () => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true);
      try {
        const data = await BlogService.getAll(page, 6);
        setPosts(data.posts);
        setTotalPages(data.totalPages);
      } catch (error) {
        console.error('Failed to fetch blog posts:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [page]);

  if (loading && page === 1) {
    return (
      <div className="container" style={{ padding: '40px 0', textAlign: 'center' }}>
        <p>Завантаження новин...</p>
      </div>
    );
  }

  return (
    <div className="container blog-container">
      <div className="blog-header">
        <h1>Блог та Новини TACTICRAFT</h1>
        <p>Останні новини зі світу тактичного спорядження та оновлення нашого магазину</p>
      </div>

      <div className="blog-grid">
        {posts.map(post => (
          <article key={post.id} className="blog-card">
            <Link to={`/blog/${post.id}`} className="blog-card-link">
              <div className="blog-card-image">
                <img 
                  src={post.imageUrl?.startsWith('/') ? `http://localhost:3000${post.imageUrl}` : (post.imageUrl || 'https://via.placeholder.com/600x400?text=TACTICRAFT+NEWS')} 
                  alt={post.title} 
                />
              </div>
              <div className="blog-card-content">
                <div className="blog-card-meta">
                  <span>{new Date(post.createdAt).toLocaleDateString('uk-UA')}</span>
                  {post._count && <span> • {post._count.comments} коментарів</span>}
                </div>
                <h2 className="blog-card-title">{post.title}</h2>
                <div className="blog-card-excerpt">
                  <ReactMarkdown>
                    {post.content.length > 120 ? post.content.substring(0, 120) + '...' : post.content}
                  </ReactMarkdown>
                </div>
                <span className="blog-card-more">Читати далі →</span>
              </div>
            </Link>
          </article>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button 
            disabled={page === 1} 
            onClick={() => setPage(page - 1)}
            className="btn btn-outline"
          >
            ← Попередня
          </button>
          <span className="page-info">Сторінка {page} з {totalPages}</span>
          <button 
            disabled={page === totalPages} 
            onClick={() => setPage(page + 1)}
            className="btn btn-outline"
          >
            Наступна →
          </button>
        </div>
      )}

      {posts.length === 0 && !loading && (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <h3>Наразі новин немає.</h3>
          <p>Заходьте пізніше!</p>
        </div>
      )}
    </div>
  );
};

export default BlogPage;
