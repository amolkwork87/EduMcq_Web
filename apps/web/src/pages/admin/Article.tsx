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
  const [articles, setArticles] = useState<Article[]>(MOCK_ARTICLES);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<string | null>(null);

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

  const saveArticle = () => {
    if (!formData.title || !formData.content || !formData.excerpt) {
      toast.current?.show({
        severity: 'error',
        summary: 'Validation Error',
        detail: 'Please fill in all required fields',
        life: 3000,
      });
      return;
    }

    if (isEditing && selectedArticle) {
      // Update existing article
      setArticles(prev => prev.map(a => 
        a.id === selectedArticle.id 
          ? { 
              ...a, 
              ...formData as Article,
              publishDate: a.publishDate, // Keep original publish date
            }
          : a
      ));
      toast.current?.show({
        severity: 'success',
        summary: 'Updated',
        detail: 'Article updated successfully',
        life: 3000,
      });
    } else {
      // Create new article
      const newArticle: Article = {
        id: Date.now().toString(),
        ...formData as Article,
        publishDate: new Date().toISOString().split('T')[0],
        views: 0,
        likes: 0,
        author: formData.author || 'Admin',
      };
      setArticles(prev => [newArticle, ...prev]);
      toast.current?.show({
        severity: 'success',
        summary: 'Created',
        detail: 'Article created successfully',
        life: 3000,
      });
    }

    setDialogVisible(false);
  };

  const deleteArticle = (article: Article) => {
    confirmDialog({
      message: `Are you sure you want to delete "${article.title}"?`,
      header: 'Delete Article',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        setArticles(prev => prev.filter(a => a.id !== article.id));
        toast.current?.show({
          severity: 'success',
          summary: 'Deleted',
          detail: 'Article deleted successfully',
          life: 3000,
        });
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

  const toggleFeatured = (articleId: string) => {
    setArticles(prev => prev.map(a => 
      a.id === articleId 
        ? { ...a, featured: !a.featured }
        : a
    ));
    // Ensure only one featured article
    if (!articles.find(a => a.id === articleId)?.featured) {
      setArticles(prev => prev.map(a => 
        a.id !== articleId ? { ...a, featured: false } : a
      ));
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