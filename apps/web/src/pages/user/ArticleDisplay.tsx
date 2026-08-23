// pages/user/ArticleDisplay.tsx
import React, { useState, useEffect } from 'react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { Divider } from 'primereact/divider';
import { Avatar } from 'primereact/avatar';
import { Chip } from 'primereact/chip';
import { InputText } from 'primereact/inputtext';
import { Dialog } from 'primereact/dialog';
import { Badge } from 'primereact/badge';
import { Skeleton } from 'primereact/skeleton';
import { Message } from 'primereact/message';
import '../../styles/ArticleDisplay.css';

interface Article {
  id: string;
  title: string;
  excerpt: string | null;
  content: string;
  authorName: string;
  authorAvatar?: string | null;
  category: string;
  tags: string[];
  coverImageUrl?: string | null;
  readTimeMinutes: number;
  isFeatured: boolean;
  viewCount: number;
  likeCount: number;
  publishedAt: string | null;
}

interface ArticleListResponse {
  items: Article[];
  totalCount: number;
}

const ArticleDisplay: React.FC = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [detailDialogVisible, setDetailDialogVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [animateIn, setAnimateIn] = useState(false);
  const [likeLoading, setLikeLoading] = useState(false);
  const APP_BASE_URL='http://localhost:9000'

  const loadArticles = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.set('search', searchQuery);
      if (selectedCategory) params.set('category', selectedCategory);
      params.set('pageSize', '50');

      const res = await fetch(APP_BASE_URL + `/api/articles?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to load articles');

      const data: ArticleListResponse = await res.json();
      setArticles(data.items);
      setTotalCount(data.totalCount);
    } catch (err: any) {
      setError(err.message || 'Unable to load articles');
      setArticles([]);
    } finally {
      setLoading(false);
      setAnimateIn(true);
    }
  };

  useEffect(() => {
    loadArticles();
  }, [searchQuery, selectedCategory]);

  const categories = Array.from(new Set(articles.map((a) => a.category)));
  const featuredArticle = articles.find((a) => a.isFeatured);
  const recentArticles = articles.filter((a) => !a.isFeatured);

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const openArticle = async (article: Article) => {
    // Fetch full article (also increments view on backend)
    try {
      const res = await fetch(APP_BASE_URL + `/api/articles/${article.id}`);
      if (res.ok) {
        const full = await res.json();
        setSelectedArticle(full);
      } else {
        setSelectedArticle(article);
      }
    } catch {
      setSelectedArticle(article);
    }
    setDetailDialogVisible(true);
  };

  const handleLike = async (articleId: string) => {
    setLikeLoading(true);
    try {
      const res = await fetch(APP_BASE_URL + `/api/articles/${articleId}/like`, { method: 'POST' });
      if (res.ok) {
        const { likeCount } = await res.json();
        setSelectedArticle((prev) =>
          prev ? { ...prev, likeCount } : prev
        );
        setArticles((prev) =>
          prev.map((a) => (a.id === articleId ? { ...a, likeCount } : a))
        );
      }
    } finally {
      setLikeLoading(false);
    }
  };

  // ---------- Empty / Error / Loading states ----------
  const renderEmptyState = () => (
    <div className="no-articles">
      <i className="pi pi-book" style={{ fontSize: '3rem', opacity: 0.4 }} />
      <h3>No articles published yet</h3>
      <p>Check back soon for expert insights and tips.</p>
    </div>
  );

  const renderFeaturedArticle = () => {
    if (loading) {
      return (
        <div className="featured-article">
          <Skeleton height="280px" className="border-round" />
        </div>
      );
    }
    if (!featuredArticle) return null;

    return (
      <div className={`featured-article slide-up delay-1 ${animateIn ? 'show' : ''}`}>
        <div className="featured-banner">
          <Badge value="Featured" severity="warning" className="featured-badge" />
          {featuredArticle.coverImageUrl && (
            <div className="featured-image">
              <img src={featuredArticle.coverImageUrl} alt={featuredArticle.title} />
            </div>
          )}
          <div className="featured-content">
            <div className="featured-meta">
              <Tag value={featuredArticle.category} severity="info" />
              <span className="featured-date">{formatDate(featuredArticle.publishedAt)}</span>
              <span className="featured-readtime">
                📖 {featuredArticle.readTimeMinutes} min read
              </span>
            </div>
            <h2 className="featured-title">{featuredArticle.title}</h2>
            <p className="featured-excerpt">{featuredArticle.excerpt}</p>
            <div className="featured-footer">
              <div className="featured-author">
                <Avatar
                  label={featuredArticle.authorName[0]}
                  shape="circle"
                  image={featuredArticle.authorAvatar || undefined}
                />
                <span className="author-name">{featuredArticle.authorName}</span>
              </div>
              <Button
                label="Read More"
                icon="pi pi-arrow-right"
                iconPos="right"
                className="featured-read-btn"
                onClick={() => openArticle(featuredArticle)}
              />
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderRecentArticles = () => (
    <div className={`recent-articles slide-up delay-2 ${animateIn ? 'show' : ''}`}>
      <div className="section-header">
        <div>
          <h2 className="section-title">Recent Articles</h2>
          <p className="section-subtitle">Latest insights and updates from our experts</p>
        </div>
        <div className="section-actions">
          <div className="search-wrapper">
            <i className="pi pi-search search-icon" />
            <InputText
              placeholder="Search articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
          <div className="category-filter">
            <Button
              label="All"
              className={`category-btn ${!selectedCategory ? 'active' : ''}`}
              onClick={() => setSelectedCategory(null)}
            />
            {categories.map((cat) => (
              <Button
                key={cat}
                label={cat}
                className={`category-btn ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              />
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="articles-grid">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} height="320px" className="border-round" />
          ))}
        </div>
      ) : error ? (
        <Message
          severity="warn"
          className="w-full"
          content={
            <div className="flex align-items-center justify-content-between w-full">
              <span>{error}</span>
              <Button label="Retry" icon="pi pi-refresh" size="small" text onClick={loadArticles} />
            </div>
          }
        />
      ) : recentArticles.length === 0 && !featuredArticle ? (
        renderEmptyState()
      ) : recentArticles.length === 0 ? (
        <div className="no-articles">
          <i className="pi pi-search" />
          <h3>No articles found</h3>
          <p>Try adjusting your search or filter</p>
        </div>
      ) : (
        <div className="articles-grid">
          {recentArticles.map((article, index) => (
            <div
              key={article.id}
              className="article-card-wrapper"
              style={{ animationDelay: `${(index % 3) * 50}ms` }}
            >
              <Card className="article-card" onClick={() => openArticle(article)}>
                {article.coverImageUrl && (
                  <div className="article-image">
                    <img src={article.coverImageUrl} alt={article.title} />
                  </div>
                )}
                <div className="article-body">
                  <div className="article-meta">
                    <Tag value={article.category} severity="info" className="article-category" />
                    <span className="article-date">{formatDate(article.publishedAt)}</span>
                  </div>
                  <h3 className="article-title">{article.title}</h3>
                  <p className="article-excerpt">{article.excerpt}</p>
                  <div className="article-tags">
                    {article.tags?.slice(0, 3).map((tag) => (
                      <Chip key={tag} label={tag} className="article-tag" />
                    ))}
                    {article.tags?.length > 3 && (
                      <span className="more-tags">+{article.tags.length - 3}</span>
                    )}
                  </div>
                  <div className="article-footer">
                    <div className="article-author">
                      <Avatar label={article.authorName[0]} shape="circle" />
                      <span>{article.authorName}</span>
                    </div>
                    <div className="article-stats">
                      <span className="stat">
                        <i className="pi pi-eye" /> {article.viewCount}
                      </span>
                      <span className="stat">
                        <i className="pi pi-heart" /> {article.likeCount}
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderDetailDialog = () => {
    if (!selectedArticle) return null;

    return (
      <Dialog
        header={selectedArticle.title}
        visible={detailDialogVisible}
        style={{ width: '800px', maxWidth: '95vw' }}
        onHide={() => setDetailDialogVisible(false)}
        className="article-detail-dialog"
        closable
      >
        <div className="article-detail">
          {selectedArticle.coverImageUrl && (
            <div className="detail-image">
              <img src={selectedArticle.coverImageUrl} alt={selectedArticle.title} />
            </div>
          )}

          <div className="detail-meta">
            <Tag value={selectedArticle.category} severity="info" />
            <span className="detail-date">{formatDate(selectedArticle.publishedAt)}</span>
            <span className="detail-readtime">
              📖 {selectedArticle.readTimeMinutes} min read
            </span>
          </div>

          <div className="detail-content">
            <p className="detail-text" style={{ whiteSpace: 'pre-line' }}>
              {selectedArticle.content}
            </p>
          </div>

          <div className="detail-tags">
            <strong>Tags:</strong>
            {selectedArticle.tags?.map((tag) => (
              <Chip key={tag} label={tag} className="detail-tag" />
            ))}
          </div>

          <Divider />

          <div className="detail-footer">
            <div className="detail-author">
              <Avatar label={selectedArticle.authorName[0]} shape="circle" size="large" />
              <div>
                <div className="author-name">{selectedArticle.authorName}</div>
                <div className="author-title">Education Expert</div>
              </div>
            </div>
            <div className="detail-actions">
              <Button
                icon="pi pi-heart"
                label={`Like (${selectedArticle.likeCount})`}
                className="like-btn"
                loading={likeLoading}
                onClick={() => handleLike(selectedArticle.id)}
              />
              <Button icon="pi pi-share-alt" label="Share" className="share-btn" text />
            </div>
          </div>
        </div>
      </Dialog>
    );
  };

  return (
    <div className={`article-display ${animateIn ? 'fade-in' : ''}`}>
      <div className="articles-header">
        <div className="header-left">
          <div className="header-icon">
            <i className="pi pi-book" />
          </div>
          <div className="header-text">
            <h1 className="page-title">Articles & Insights</h1>
            <p className="page-subtitle">
              Expert articles, tips, and resources to enhance your learning journey
            </p>
          </div>
        </div>
        <div className="header-stats">
          <div className="stat-item">
            <span className="stat-number">{loading ? '–' : totalCount}</span>
            <span className="stat-label">Articles</span>
          </div>
          <div className="stat-divider" />
          <div className="stat-item">
            <span className="stat-number">
              {loading
                ? '–'
                : articles.reduce((acc, a) => acc + a.viewCount, 0).toLocaleString()}
            </span>
            <span className="stat-label">Total Views</span>
          </div>
        </div>
      </div>

      {renderFeaturedArticle()}
      {renderRecentArticles()}
      {renderDetailDialog()}
    </div>
  );
};

export default ArticleDisplay;