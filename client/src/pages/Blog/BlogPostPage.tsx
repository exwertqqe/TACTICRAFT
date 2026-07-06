import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { BlogService } from '../../services/blog.service';
import { useAuth } from '../../contexts/AuthContext';
import type { BlogPost } from '../../types';
import { Calendar, User, MessageSquare, ArrowLeft, Trash2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import './BlogPostPage.css';

const BlogPostPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchPost = async () => {
      if (!id) return;
      try {
        const data = await BlogService.getById(parseInt(id));
        setPost(data);
      } catch (error) {
        console.error('Failed to fetch post:', error);
        navigate('/blog');
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id, navigate]);

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !comment.trim() || !post) return;

    setIsSubmitting(true);
    try {
      const newComment = await BlogService.addComment(post.id, comment);
      setPost({
        ...post,
        comments: [newComment, ...(post.comments || [])]
      });
      setComment('');
    } catch (error) {
      console.error('Failed to add comment:', error);
      alert('Помилка при додаванні коментаря');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId: number) => {
    if (!window.confirm('Ви впевнені, що хочете видалити цей коментар?')) return;

    try {
      await BlogService.deleteComment(commentId);
      setPost(prev => prev ? {
        ...prev,
        comments: prev.comments?.filter(c => c.id !== commentId)
      } : null);
    } catch (error) {
      console.error('Failed to delete comment:', error);
    }
  };

  if (loading) {
    return <div className="container" style={{ padding: '80px 0', textAlign: 'center' }}>Завантаження...</div>;
  }

  if (!post) return null;

  return (
    <div className="container post-container">
      <Link to="/blog" className="back-link">
        <ArrowLeft size={18} /> Назад до блогу
      </Link>

      <article className="post-full">
        <header className="post-header">
          <div className="post-meta">
            <span className="meta-item"><Calendar size={16} /> {new Date(post.createdAt).toLocaleDateString('uk-UA')}</span>
            <span className="meta-item"><User size={16} /> {post.author?.name || 'Адмін'}</span>
            <span className="meta-item"><MessageSquare size={16} /> {post.comments?.length || 0} коментарів</span>
          </div>
          <h1 className="post-title">{post.title}</h1>
        </header>

        {post.imageUrl && (
          <div className="post-banner">
            <img 
              src={post.imageUrl?.startsWith('/') ? `http://localhost:3000${post.imageUrl}` : post.imageUrl} 
              alt={post.title} 
            />
          </div>
        )}

        <div className="post-content">
          <ReactMarkdown>{post.content}</ReactMarkdown>
        </div>
      </article>

      <section className="comments-section">
        <h3>Коментарі ({post.comments?.length || 0})</h3>

        {user ? (
          <form className="comment-form" onSubmit={handleSubmitComment}>
            <textarea
              placeholder="Напишіть ваш коментар..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              required
              rows={4}
            ></textarea>
            <button 
              type="submit" 
              className="btn btn-primary" 
              disabled={isSubmitting || !comment.trim()}
            >
              {isSubmitting ? 'Відправка...' : 'Відправити'}
            </button>
          </form>
        ) : (
          <div className="comment-login-prompt">
            <p>Будь ласка, <Link to="/login">увійдіть</Link>, щоб залишити коментар.</p>
          </div>
        )}

        <div className="comments-list">
          {post.comments?.map(c => (
            <div key={c.id} className="comment-item">
              <div className="comment-header">
                <span className="comment-author">{c.user?.name || 'Користувач'}</span>
                <span className="comment-date">{new Date(c.createdAt).toLocaleDateString('uk-UA')}</span>
                {(user?.id === c.userId || user?.role === 'ADMIN') && (
                  <button 
                    onClick={() => handleDeleteComment(c.id)}
                    className="delete-comment-btn"
                    title="Видалити"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
              <div className="comment-text">{c.content}</div>
            </div>
          ))}
          {(!post.comments || post.comments.length === 0) && (
            <p className="no-comments">Будьте першим, хто прокоментує!</p>
          )}
        </div>
      </section>
    </div>
  );
};

export default BlogPostPage;
