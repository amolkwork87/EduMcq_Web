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
import '../../styles/ArticleDisplay.css';

interface Article {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  author: string;
  authorAvatar?: string;
  publishDate: string;
  category: string;
  tags: string[];
  readTime: number;
  imageUrl?: string;
  featured?: boolean;
  views: number;
  likes: number;
}

const mockArticles: Article[] = [
  {
    id: '1',
    title: 'A worksheet a day keeps math fear away',
    content: `Mathematics is like ladyfingers; students either love it, or can't stand it. It is probably the first subject in the academic curriculum of your child that he'd start relating to real life. So ignoring, fearing, avoiding, or not doing maths is not in our options.

    The key to mastering mathematics lies in consistent practice. Just like playing a musical instrument or learning a sport, mathematics requires daily engagement to build fluency and confidence.

    In this article, we'll explore practical strategies to help your child develop a positive relationship with mathematics and overcome math anxiety.`,
    excerpt: 'Mathematics is like ladyfingers; students either love it, or can\'t stand it...',
    author: 'Dr. Sarah Johnson',
    publishDate: '2026-08-17',
    category: 'Mathematics',
    tags: ['Math Anxiety', 'Practice', 'Education', 'Parenting'],
    readTime: 5,
    imageUrl: '/api/placeholder/800/400',
    featured: true,
    views: 1247,
    likes: 89,
  },
  {
    id: '2',
    title: 'Roman Numerals: A Journey Through Time',
    content: `Roman numerals represent one of the earliest standardized number systems in human history. Still used today in various contexts, understanding Roman numerals helps students appreciate the evolution of mathematics.

    This comprehensive guide covers everything from basic Roman numeral notation to advanced applications in modern times.`,
    excerpt: 'Roman numerals represent one of the earliest standardized number systems...',
    author: 'Prof. James Miller',
    publishDate: '2026-08-17',
    category: 'History',
    tags: ['Roman Numerals', 'History', 'Number Systems'],
    readTime: 4,
    imageUrl: '/api/placeholder/800/400',
    featured: false,
    views: 856,
    likes: 45,
  },
  {
    id: '3',
    title: 'Building Maths Confidence For 10th Boards',
    content: `Board examinations can be daunting, especially for subjects like mathematics. However, with the right approach and mindset, students can not only excel but also develop a lasting appreciation for the subject.

    This article provides proven strategies for building mathematical confidence, including practice techniques, time management, and overcoming exam anxiety.`,
    excerpt: 'Board examinations can be daunting, especially for subjects like mathematics...',
    author: 'Ms. Priya Sharma',
    publishDate: '2026-05-25',
    category: 'Exams',
    tags: ['Board Exams', 'Class 10', 'Exam Preparation', 'Confidence'],
    readTime: 6,
    imageUrl: '/api/placeholder/800/400',
    featured: false,
    views: 2341,
    likes: 156,
  },
  {
    id: '4',
    title: 'The Zero Story - Division by Zero',
    content: `Zero is arguably the most fascinating number in mathematics. Its discovery revolutionized mathematics and laid the foundation for modern computing.

    In this article, we explore the concept of division by zero, why it's undefined, and the historical journey of zero from ancient civilizations to modern mathematics.`,
    excerpt: 'Zero is arguably the most fascinating number in mathematics...',
    author: 'Dr. Michael Chen',
    publishDate: '2013-12-19',
    category: 'Mathematics',
    tags: ['Zero', 'History of Mathematics', 'Number Theory'],
    readTime: 7,
    imageUrl: '/api/placeholder/800/400',
    featured: false,
    views: 3120,
    likes: 203,
  },
  {
    id: '5',
    title: 'How to tackle Math Olympiad questions - Part 1',
    content: `Mathematics Olympiads challenge students to think beyond the classroom curriculum. Success in these competitions requires problem-solving skills, creativity, and a deep understanding of mathematical concepts.

    This multi-part series explores strategies for tackling Olympiad-style questions, with examples and practice problems.`,
    excerpt: 'Mathematics Olympiads challenge students to think beyond the classroom curriculum...',
    author: 'Prof. David Kim',
    publishDate: '2012-01-07',
    category: 'Olympiad',
    tags: ['Olympiad', 'Problem Solving', 'Competition', 'Advanced Math'],
    readTime: 8,
    imageUrl: '/api/placeholder/800/400',
    featured: false,
    views: 1890,
    likes: 134,
  },
  {
    id: '6',
    title: 'Mathematics in Everyday Life',
    content: `From cooking recipes to financial planning, mathematics is everywhere around us. Understanding the practical applications of mathematics helps students appreciate its relevance and importance.

    This article highlights various real-world applications of mathematical concepts and how they shape our daily lives.`,
    excerpt: 'From cooking recipes to financial planning, mathematics is everywhere around us...',
    author: 'Ms. Emma Watson',
    publishDate: '2026-08-10',
    category: 'Real Life',
    tags: ['Real World Math', 'Applications', 'Practical Math'],
    readTime: 4,
    imageUrl: '/api/placeholder/800/400',
    featured: false,
    views: 678,
    likes: 42,
  },
];

const ArticleDisplay: React.FC = () => {
  const [articles, setArticles] = useState<Article[]>(mockArticles);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [detailDialogVisible, setDetailDialogVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [animateIn, setAnimateIn] = useState(false);

  useEffect(() => {
    setAnimateIn(true);
  }, []);

  const categories = Array.from(new Set(articles.map(a => a.category)));
  const featuredArticle = articles.find(a => a.featured);
  const recentArticles = articles
    .filter(a => !a.featured)
    .sort((a, b) => new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime());

  const filteredArticles = recentArticles.filter(article => {
    const matchSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        article.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        article.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchCategory = !selectedCategory || article.category === selectedCategory;
    return matchSearch && matchCategory;
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const openArticle = (article: Article) => {
    setSelectedArticle(article);
    setDetailDialogVisible(true);
    // Increment views
    setArticles(prev => prev.map(a => 
      a.id === article.id ? { ...a, views: a.views + 1 } : a
    ));
  };

  const handleLike = (articleId: string) => {
    setArticles(prev => prev.map(a => 
      a.id === articleId ? { ...a, likes: a.likes + 1 } : a
    ));
  };

  const renderFeaturedArticle = () => {
    if (!featuredArticle) return null;

    return (
      <div className={`featured-article slide-up delay-1 ${animateIn ? 'show' : ''}`}>
        <div className="featured-banner">
          <Badge value="Featured" severity="warning" className="featured-badge" />
          {featuredArticle.imageUrl && (
            <div className="featured-image">
              <img src={featuredArticle.imageUrl} alt={featuredArticle.title} />
            </div>
          )}
          <div className="featured-content">
            <div className="featured-meta">
              <Tag value={featuredArticle.category} severity="info" />
              <span className="featured-date">{formatDate(featuredArticle.publishDate)}</span>
              <span className="featured-readtime">📖 {featuredArticle.readTime} min read</span>
            </div>
            <h2 className="featured-title">{featuredArticle.title}</h2>
            <p className="featured-excerpt">{featuredArticle.excerpt}</p>
            <div className="featured-footer">
              <div className="featured-author">
                <Avatar label={featuredArticle.author[0]} shape="circle" />
                <span className="author-name">{featuredArticle.author}</span>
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

  const renderRecentArticles = () => {
    return (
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
              {categories.map(cat => (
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

        <div className="articles-grid">
          {filteredArticles.length > 0 ? (
            filteredArticles.map((article, index) => (
              <div 
                key={article.id} 
                className="article-card-wrapper"
                style={{ animationDelay: `${(index % 3) * 50}ms` }}
              >
                <Card className="article-card" onClick={() => openArticle(article)}>
                  {article.imageUrl && (
                    <div className="article-image">
                      <img src={article.imageUrl} alt={article.title} />
                    </div>
                  )}
                  <div className="article-body">
                    <div className="article-meta">
                      <Tag value={article.category} severity="info" className="article-category" />
                      <span className="article-date">{formatDate(article.publishDate)}</span>
                    </div>
                    <h3 className="article-title">{article.title}</h3>
                    <p className="article-excerpt">{article.excerpt}</p>
                    <div className="article-tags">
                      {article.tags.slice(0, 3).map(tag => (
                        <Chip key={tag} label={tag} className="article-tag" />
                      ))}
                      {article.tags.length > 3 && (
                        <span className="more-tags">+{article.tags.length - 3}</span>
                      )}
                    </div>
                    <div className="article-footer">
                      <div className="article-author">
                        <Avatar label={article.author[0]} shape="circle" />
                        <span>{article.author}</span>
                      </div>
                      <div className="article-stats">
                        <span className="stat">
                          <i className="pi pi-eye" />
                          {article.views}
                        </span>
                        <span className="stat">
                          <i className="pi pi-heart" />
                          {article.likes}
                        </span>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            ))
          ) : (
            <div className="no-articles">
              <i className="pi pi-search" />
              <h3>No articles found</h3>
              <p>Try adjusting your search or filter</p>
            </div>
          )}
        </div>
      </div>
    );
  };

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
          {selectedArticle.imageUrl && (
            <div className="detail-image">
              <img src={selectedArticle.imageUrl} alt={selectedArticle.title} />
            </div>
          )}
          
          <div className="detail-meta">
            <Tag value={selectedArticle.category} severity="info" />
            <span className="detail-date">{formatDate(selectedArticle.publishDate)}</span>
            <span className="detail-readtime">📖 {selectedArticle.readTime} min read</span>
          </div>

          <div className="detail-content">
            <p className="detail-text">{selectedArticle.content}</p>
          </div>

          <div className="detail-tags">
            <strong>Tags:</strong>
            {selectedArticle.tags.map(tag => (
              <Chip key={tag} label={tag} className="detail-tag" />
            ))}
          </div>

          <Divider />

          <div className="detail-footer">
            <div className="detail-author">
              <Avatar label={selectedArticle.author[0]} shape="circle" size="large" />
              <div>
                <div className="author-name">{selectedArticle.author}</div>
                <div className="author-title">Education Expert</div>
              </div>
            </div>
            <div className="detail-actions">
              <Button
                icon="pi pi-heart"
                label={`Like (${selectedArticle.likes})`}
                className="like-btn"
                onClick={() => handleLike(selectedArticle.id)}
              />
              <Button
                icon="pi pi-share-alt"
                label="Share"
                className="share-btn"
                text
              />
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
            <span className="stat-number">{articles.length}</span>
            <span className="stat-label">Articles</span>
          </div>
          <div className="stat-divider" />
          <div className="stat-item">
            <span className="stat-number">{articles.reduce((acc, a) => acc + a.views, 0).toLocaleString()}</span>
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