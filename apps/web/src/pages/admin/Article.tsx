// pages/admin/ArticleAdmin.tsx
import React, { useState, useEffect, useRef } from 'react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Dropdown } from 'primereact/dropdown';
import { Chip } from 'primereact/chip';
import { Tag } from 'primereact/tag';
import { Toast } from 'primereact/toast';
import { Dialog } from 'primereact/dialog';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Avatar } from 'primereact/avatar';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { FileUpload } from 'primereact/fileupload';
import { Badge } from 'primereact/badge';
import { ToggleButton } from 'primereact/togglebutton';
import '../../styles/ArticleAdmin.css';
import { Message } from 'primereact/message';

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
  featured: boolean;
  views: number;
  likes: number;
  status: 'Published' | 'Draft' | 'Archived';
}

const MOCK_ARTICLES: Article[] = [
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
    status: 'Published',
  },
  // ... more mock articles
];

const CATEGORY_OPTIONS = [
  { label: 'Mathematics', value: 'Mathematics' },
  { label: 'Science', value: 'Science' },
  { label: 'History', value: 'History' },
  { label: 'Exams', value: 'Exams' },
  { label: 'Olympiad', value: 'Olympiad' },
  { label: 'Real Life', value: 'Real Life' },
  { label: 'Technology', value: 'Technology' },
];

const STATUS_OPTIONS = [
  { label: 'Published', value: 'Published' },
  { label: 'Draft', value: 'Draft' },
  { label: 'Archived', value: 'Archived' },
];

const ArticleAdmin: React.FC = () => {
  const toast = useRef<Toast>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<string | null>(null);
  const APP_BASE_URL = 'http://localhost:9000';
  const token = localStorage.getItem('auth_token');

  // Form state
  const [formData, setFormData] = useState<Partial<Article>>({
    title: '',
    content: '',
    excerpt: '',
    category: 'Mathematics',
    tags: [],
    readTime: 5,
    featured: false,
    status: 'Draft',
    author: 'Admin',
  });
  const [tagInput, setTagInput] = useState('');

  const loadArticles = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.set('search', searchQuery);
      if (filterStatus) params.set('status', filterStatus.toLowerCase());
      if (filterCategory) params.set('category', filterCategory);
      params.set('pageSize', '50');

      const res = await fetch(APP_BASE_URL + `/api/articles/admin?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },

      });
      if (!res.ok) throw new Error('Failed to load articles');

      const data = await res.json();
      // map backend fields → frontend shape if needed
      setArticles(
        data.items.map((a: any) => ({
          id: a.id,
          title: a.title,
          content: a.content,
          excerpt: a.excerpt,
          author: a.authorName,
          publishDate: a.publishedAt?.split('T')[0] ?? a.createdAt?.split('T')[0],
          category: a.category,
          tags: a.tags ?? [],
          readTime: a.readTimeMinutes,
          imageUrl: a.coverImageUrl,
          featured: a.isFeatured,
          views: a.viewCount,
          likes: a.likeCount,
          status: a.status.charAt(0).toUpperCase() + a.status.slice(1), // Published / Draft
        }))
      );
      setTotalCount(data.totalCount);
    } catch (err: any) {
      setError(err.message);
      setArticles([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadArticles();
  }, [searchQuery, filterStatus, filterCategory]);

  useEffect(() => {
    setAnimateIn(true);
  }, []);

  const filteredArticles = articles.filter(article => {
    const matchSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchStatus = !filterStatus || article.status === filterStatus;
    const matchCategory = !filterCategory || article.category === filterCategory;
    return matchSearch && matchStatus && matchCategory;
  });

  const openNewArticle = () => {
    setFormData({
      title: '',
      content: '',
      excerpt: '',
      category: 'Mathematics',
      tags: [],
      readTime: 5,
      featured: false,
      status: 'Draft',
      author: 'Admin',
    });
    setIsEditing(false);
    setDialogVisible(true);
  };

  const openEditArticle = (article: Article) => {
    setFormData(article);
    setIsEditing(true);
    setDialogVisible(true);
  };

  const saveArticle = async () => {
    if (!formData.title || !formData.content || !formData.excerpt) {
      toast.current?.show({
        severity: 'error',
        summary: 'Validation Error',
        detail: 'Please fill in all required fields',
        life: 3000,
      });
      return;
    }

    const payload = {
      title: formData.title,
      excerpt: formData.excerpt,
      content: formData.content,
      authorName: formData.author || 'Admin',
      category: formData.category,
      tags: formData.tags,
      coverImageUrl: formData.imageUrl,
      readTimeMinutes: formData.readTime || 5,
      isFeatured: formData.featured || false,
      status: (formData.status || 'Draft').toLowerCase(),
    };

    try {
      const url = isEditing ? `/api/articles/${selectedArticle!.id}` : '/api/articles';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(APP_BASE_URL + url, {
        method,
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Save failed');
      }

      toast.current?.show({
        severity: 'success',
        summary: isEditing ? 'Updated' : 'Created',
        detail: `Article ${isEditing ? 'updated' : 'created'} successfully`,
        life: 3000,
      });

      setDialogVisible(false);
      loadArticles();
    } catch (err: any) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: err.message,
        life: 4000,
      });
    }
  };

  const deleteArticle = (article: Article) => {
    confirmDialog({
      message: `Are you sure you want to delete "${article.title}"?`,
      header: 'Delete Article',
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          const res = await fetch(APP_BASE_URL + `/api/articles/${article.id}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` },

          });
          if (!res.ok) throw new Error('Delete failed');
          toast.current?.show({
            severity: 'success',
            summary: 'Deleted',
            detail: 'Article deleted successfully',
            life: 3000,
          });
          loadArticles();
        } catch (err: any) {
          toast.current?.show({
            severity: 'error',
            summary: 'Error',
            detail: err.message,
            life: 4000,
          });
        }
      },
    });
  };

  const handleTagAdd = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!formData.tags?.includes(tagInput.trim())) {
        setFormData(prev => ({
          ...prev,
          tags: [...(prev.tags || []), tagInput.trim()],
        }));
      }
      setTagInput('');
    }
  };

  const handleTagRemove = (tag: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags?.filter(t => t !== tag) || [],
    }));
  };

  const toggleFeatured = async (articleId: string) => {
    try {
      const res = await fetch(APP_BASE_URL + `/api/articles/${articleId}/featured`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },

      });
      if (!res.ok) throw new Error('Failed to update featured');
      loadArticles();
    } catch (err: any) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: err.message,
        life: 3000,
      });
    }
  };



  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  // Table templates
  const statusBody = (row: Article) => {
    const statusMap = {
      'Published': { severity: 'success', icon: 'pi pi-check-circle' },
      'Draft': { severity: 'warning', icon: 'pi pi-pencil' },
      'Archived': { severity: 'secondary', icon: 'pi pi-archive' },
    };
    const status = statusMap[row.status as keyof typeof statusMap] || statusMap['Draft'];
    return (
      <Tag
        value={row.status}
        severity={status.severity as any}
        icon={status.icon}
        className="status-tag"
      />
    );
  };

  const featuredBody = (row: Article) => {
    return (
      <ToggleButton
        onLabel="Featured"
        offLabel="Not Featured"
        onIcon="pi pi-star-fill"
        offIcon="pi pi-star"
        checked={row.featured}
        onChange={() => toggleFeatured(row.id)}
        className="featured-toggle"
      />
    );
  };

  const actionsBody = (row: Article) => {
    return (
      <div className="table-actions">
        <Button
          icon="pi pi-pencil"
          severity="info"
          text
          rounded
          size="small"
          onClick={() => openEditArticle(row)}
          tooltip="Edit"
          tooltipOptions={{ position: 'top' }}
        />
        <Button
          icon="pi pi-trash"
          severity="danger"
          text
          rounded
          size="small"
          onClick={() => deleteArticle(row)}
          tooltip="Delete"
          tooltipOptions={{ position: 'top' }}
        />
      </div>
    );
  };

  return (
    <div className={`article-admin ${animateIn ? 'fade-in' : ''}`}>
      <Toast ref={toast} />
      <ConfirmDialog />

      {/* ========== HEADER ========== */}
      <div className="admin-header">
        <div className="header-left">
          <div className="header-icon">
            <i className="pi pi-pencil" />
          </div>
          <div className="header-text">
            <h1 className="page-title">Article Management</h1>
            <p className="page-subtitle">
              Create, edit, and manage articles for the platform
            </p>
          </div>
        </div>
        <div className="header-actions">
          <Badge
            value={`${articles.filter(a => a.status === 'Published').length} published`}
            severity="info"
            className="status-badge"
          />
          <Button
            label="Write Article"
            icon="pi pi-plus"
            className="btn-primary"
            onClick={openNewArticle}
          />
        </div>
      </div>

      {/* ========== STATS ========== */}
      <div className="admin-stats">
        <div className="stat-card">
          <div className="stat-icon blue">
            <i className="pi pi-file" />
          </div>
          <div className="stat-content">
            <span className="stat-label">Total Articles</span>
            <span className="stat-value">{articles.length}</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">
            <i className="pi pi-check-circle" />
          </div>
          <div className="stat-content">
            <span className="stat-label">Published</span>
            <span className="stat-value">{articles.filter(a => a.status === 'Published').length}</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">
            <i className="pi pi-pencil" />
          </div>
          <div className="stat-content">
            <span className="stat-label">Drafts</span>
            <span className="stat-value">{articles.filter(a => a.status === 'Draft').length}</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple">
            <i className="pi pi-star" />
          </div>
          <div className="stat-content">
            <span className="stat-label">Featured</span>
            <span className="stat-value">{articles.filter(a => a.featured).length}</span>
          </div>
        </div>
      </div>

      {/* ========== FILTERS ========== */}
      <div className="filters-section">
        <div className="filters-wrapper">
          <div className="search-wrapper">
            <i className="pi pi-search search-icon" />
            <InputText
              placeholder="Search articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
          <Dropdown
            value={filterStatus}
            options={[{ label: 'All Status', value: null }, ...STATUS_OPTIONS]}
            onChange={(e) => setFilterStatus(e.value)}
            placeholder="Filter by Status"
            className="filter-dropdown"
            showClear
          />
          <Dropdown
            value={filterCategory}
            options={[{ label: 'All Categories', value: null }, ...CATEGORY_OPTIONS]}
            onChange={(e) => setFilterCategory(e.value)}
            placeholder="Filter by Category"
            className="filter-dropdown"
            showClear
          />
        </div>
        <div className="filter-results">
          <span className="results-count">
            Showing {filteredArticles.length} of {articles.length} articles
          </span>
        </div>
      </div>

      {/* ========== ARTICLES TABLE ========== */}
      <Card className="table-card">
        <DataTable
          value={filteredArticles}
          size="small"
          stripedRows
          className="articles-table"
          scrollable
          scrollHeight="400px"
          paginator
          rows={10}
          rowsPerPageOptions={[5, 10, 25, 50]}
          emptyMessage={
            loading ? (
              'Loading...'
            ) : error ? (
              <div className="p-3">
                <Message severity="warn" text={error} />
                <Button
                  label="Retry"
                  icon="pi pi-refresh"
                  className="mt-2"
                  size="small"
                  onClick={loadArticles}
                />
              </div>
            ) : (
              <div className="text-center p-4">
                <i className="pi pi-file" style={{ fontSize: '2rem', opacity: 0.4 }} />
                <p className="mt-2 mb-0">
                  No articles yet. Click <strong>Write Article</strong> to create the first one.
                </p>
              </div>
            )
          }
        >
          <Column
            header="#"
            body={(_, options) => options.rowIndex + 1}
            style={{ width: '50px' }}
          />
          <Column
            field="title"
            header="Title"
            style={{ minWidth: '200px' }}
            body={(row) => (
              <div className="title-cell">
                <span className="title-text">{row.title}</span>
                {row.featured && <i className="pi pi-star-fill featured-star" />}
              </div>
            )}
          />
          <Column
            field="category"
            header="Category"
            style={{ width: '120px' }}
            body={(row) => (
              <Tag value={row.category} className="category-tag" />
            )}
          />
          <Column
            header="Status"
            body={statusBody}
            style={{ width: '120px' }}
          />
          <Column
            field="views"
            header="Views"
            style={{ width: '80px' }}
            body={(row) => (
              <span className="views-count">{row.views.toLocaleString()}</span>
            )}
          />
          <Column
            header="Featured"
            body={featuredBody}
            style={{ width: '120px' }}
          />
          <Column
            field="publishDate"
            header="Date"
            style={{ width: '110px' }}
            body={(row) => formatDate(row.publishDate)}
          />
          <Column
            header="Actions"
            body={actionsBody}
            style={{ width: '100px' }}
          />
        </DataTable>
      </Card>

      {/* ========== EDIT/CREATE DIALOG ========== */}
      <Dialog
        header={isEditing ? 'Edit Article' : 'Write New Article'}
        visible={dialogVisible}
        style={{ width: '800px', maxWidth: '95vw' }}
        onHide={() => setDialogVisible(false)}
        className="article-form-dialog"
        closable
      >
        <div className="article-form">
          <div className="form-group">
            <label className="form-label required">Title</label>
            <InputText
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Enter article title..."
              className="form-input"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label required">Category</label>
              <Dropdown
                value={formData.category}
                options={CATEGORY_OPTIONS}
                onChange={(e) => setFormData(prev => ({ ...prev, category: e.value }))}
                className="form-dropdown"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Read Time (minutes)</label>
              <InputText
                type="number"
                value={formData.readTime?.toString()}
                onChange={(e) => setFormData(prev => ({ ...prev, readTime: parseInt(e.target.value) || 5 }))}
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label required">Excerpt</label>
            <InputTextarea
              value={formData.excerpt}
              onChange={(e) => setFormData(prev => ({ ...prev, excerpt: e.target.value }))}
              placeholder="Write a brief summary of the article..."
              rows={2}
              className="form-textarea"
            />
          </div>

          <div className="form-group">
            <label className="form-label required">Content</label>
            <InputTextarea
              value={formData.content}
              onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
              placeholder="Write your article content here..."
              rows={8}
              className="form-textarea"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Tags</label>
            <div className="tags-input-wrapper">
              <InputText
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={handleTagAdd}
                placeholder="Type tag and press Enter..."
                className="tags-input"
              />
              <div className="tags-container">
                {formData.tags?.map(tag => (
                  <Chip
                    key={tag}
                    label={tag}
                    removable
                    onRemove={() => handleTagRemove(tag)}
                    className="tag-chip"
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Status</label>
              <Dropdown
                value={formData.status}
                options={STATUS_OPTIONS}
                onChange={(e) => setFormData(prev => ({ ...prev, status: e.value }))}
                className="form-dropdown"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Featured Article</label>
              <ToggleButton
                onLabel="Featured"
                offLabel="Not Featured"
                onIcon="pi pi-star-fill"
                offIcon="pi pi-star"
                checked={formData.featured || false}
                onChange={(e) => setFormData(prev => ({ ...prev, featured: e.value }))}
                className="featured-toggle-form"
              />
            </div>
          </div>

          <div className="form-actions">
            <Button
              label="Cancel"
              icon="pi pi-times"
              onClick={() => setDialogVisible(false)}
              className="p-button-text"
            />
            <Button
              label={isEditing ? 'Update Article' : 'Publish Article'}
              icon={isEditing ? 'pi pi-save' : 'pi pi-send'}
              className="btn-primary"
              onClick={saveArticle}
            />
          </div>
        </div>
      </Dialog>
    </div>
  );
};

export default ArticleAdmin;