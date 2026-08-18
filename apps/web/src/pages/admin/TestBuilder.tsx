// pages/admin/TestBuilder.tsx
import React, { useState, useEffect, useRef } from 'react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Dropdown } from 'primereact/dropdown';
import { Tag } from 'primereact/tag';
import { Dialog } from 'primereact/dialog';
import { Toast } from 'primereact/toast';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { Badge } from 'primereact/badge';
import { ProgressBar } from 'primereact/progressbar';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { ToggleButton } from 'primereact/togglebutton';
import { Slider } from 'primereact/slider';
import { Chip } from 'primereact/chip';
import { Checkbox } from 'primereact/checkbox';
import { RadioButton } from 'primereact/radiobutton';
import '../../styles/TestBuilder.css';

interface Question {
  id: string;
  text: string;
  options: string[];
  correctOption: number;
  difficulty: 1 | 2 | 3;
  topic: string;
  exam: string;
  subject: string;
  concept: string;
}

interface TestTemplate {
  id: string;
  name: string;
  description: string;
  exam: string;
  subject: string;
  topics: string[];
  difficultyDistribution: {
    easy: number;
    medium: number;
    hard: number;
  };
  totalQuestions: number;
  timeLimit: number;
  passingScore: number;
  isActive: boolean;
  createdAt: string;
  lastUsed: string;
  usageCount: number;
  averageScore: number;
}

const MOCK_TEMPLATES: TestTemplate[] = [
  {
    id: '1',
    name: 'JEE Physics - Mechanics',
    description: 'Comprehensive test covering mechanics topics for JEE Main',
    exam: 'JEE',
    subject: 'Physics',
    topics: ['Kinematics', 'Newton Laws', 'Work & Energy', 'Rotational Motion'],
    difficultyDistribution: { easy: 30, medium: 50, hard: 20 },
    totalQuestions: 30,
    timeLimit: 45,
    passingScore: 60,
    isActive: true,
    createdAt: '2026-08-10',
    lastUsed: '2026-08-17',
    usageCount: 156,
    averageScore: 68,
  },
  {
    id: '2',
    name: 'NEET Biology - Human Physiology',
    description: 'Focus on human physiology topics for NEET preparation',
    exam: 'NEET',
    subject: 'Biology',
    topics: ['Digestive System', 'Respiratory System', 'Circulatory System', 'Nervous System'],
    difficultyDistribution: { easy: 25, medium: 45, hard: 30 },
    totalQuestions: 40,
    timeLimit: 60,
    passingScore: 55,
    isActive: true,
    createdAt: '2026-08-08',
    lastUsed: '2026-08-16',
    usageCount: 98,
    averageScore: 72,
  },
  {
    id: '3',
    name: 'Olympiad Mathematics - Algebra',
    description: 'Advanced algebra questions for Olympiad preparation',
    exam: 'Olympiad',
    subject: 'Mathematics',
    topics: ['Polynomials', 'Sequences', 'Inequalities', 'Complex Numbers'],
    difficultyDistribution: { easy: 15, medium: 35, hard: 50 },
    totalQuestions: 25,
    timeLimit: 50,
    passingScore: 50,
    isActive: false,
    createdAt: '2026-08-05',
    lastUsed: '2026-08-14',
    usageCount: 45,
    averageScore: 55,
  },
  {
    id: '4',
    name: 'CBSE Chemistry - Organic',
    description: 'CBSE Class 12 Organic Chemistry practice',
    exam: 'CBSE',
    subject: 'Chemistry',
    topics: ['Hydrocarbons', 'Alcohols', 'Aldehydes', 'Ketones'],
    difficultyDistribution: { easy: 35, medium: 40, hard: 25 },
    totalQuestions: 35,
    timeLimit: 40,
    passingScore: 65,
    isActive: true,
    createdAt: '2026-08-01',
    lastUsed: '2026-08-15',
    usageCount: 210,
    averageScore: 71,
  },
];

const EXAM_OPTIONS = [
  { label: 'JEE', value: 'JEE' },
  { label: 'NEET', value: 'NEET' },
  { label: 'CBSE', value: 'CBSE' },
  { label: 'Olympiad', value: 'Olympiad' },
];

const SUBJECT_OPTIONS = [
  { label: 'Physics', value: 'Physics' },
  { label: 'Chemistry', value: 'Chemistry' },
  { label: 'Mathematics', value: 'Mathematics' },
  { label: 'Biology', value: 'Biology' },
];

const DIFFICULTY_OPTIONS = [
  { label: 'Easy', value: 1 },
  { label: 'Medium', value: 2 },
  { label: 'Hard', value: 3 },
];

const TestBuilder: React.FC = () => {
  const toast = useRef<Toast>(null);
  const [templates, setTemplates] = useState<TestTemplate[]>(MOCK_TEMPLATES);
  const [selectedTemplate, setSelectedTemplate] = useState<TestTemplate | null>(null);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [examFilter, setExamFilter] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState<Partial<TestTemplate>>({
    name: '',
    description: '',
    exam: 'JEE',
    subject: 'Physics',
    topics: [],
    difficultyDistribution: { easy: 30, medium: 50, hard: 20 },
    totalQuestions: 30,
    timeLimit: 45,
    passingScore: 60,
    isActive: true,
  });

  // Topic input
  const [topicInput, setTopicInput] = useState('');

  // Stats
  const stats = [
    {
      label: 'Total Tests',
      value: templates.length,
      icon: 'pi pi-file',
      color: 'blue',
    },
    {
      label: 'Active Tests',
      value: templates.filter(t => t.isActive).length,
      icon: 'pi pi-check-circle',
      color: 'green',
    },
    {
      label: 'Total Uses',
      value: templates.reduce((acc, t) => acc + t.usageCount, 0),
      icon: 'pi pi-play',
      color: 'orange',
    },
    {
      label: 'Avg Score',
      value: `${Math.round(templates.reduce((acc, t) => acc + t.averageScore, 0) / templates.length)}%`,
      icon: 'pi pi-chart-bar',
      color: 'purple',
    },
  ];

  useEffect(() => {
    setAnimateIn(true);
  }, []);

  const filteredTemplates = templates.filter(template => {
    const matchSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        template.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchExam = !examFilter || template.exam === examFilter;
    return matchSearch && matchExam;
  });

  const openNewTemplate = () => {
    setFormData({
      name: '',
      description: '',
      exam: 'JEE',
      subject: 'Physics',
      topics: [],
      difficultyDistribution: { easy: 30, medium: 50, hard: 20 },
      totalQuestions: 30,
      timeLimit: 45,
      passingScore: 60,
      isActive: true,
    });
    setTopicInput('');
    setIsEditing(false);
    setDialogVisible(true);
  };

  const openEditTemplate = (template: TestTemplate) => {
    setFormData(template);
    setIsEditing(true);
    setDialogVisible(true);
  };

  const saveTemplate = () => {
    if (!formData.name || !formData.description || !formData.totalQuestions) {
      toast.current?.show({
        severity: 'error',
        summary: 'Validation Error',
        detail: 'Please fill in all required fields',
        life: 3000,
      });
      return;
    }

    if (isEditing && selectedTemplate) {
      setTemplates(prev => prev.map(t => 
        t.id === selectedTemplate.id ? { ...t, ...formData as TestTemplate } : t
      ));
      toast.current?.show({
        severity: 'success',
        summary: 'Updated',
        detail: 'Test template updated successfully',
        life: 3000,
      });
    } else {
      const newTemplate: TestTemplate = {
        id: Date.now().toString(),
        ...formData as TestTemplate,
        createdAt: new Date().toISOString().split('T')[0],
        lastUsed: new Date().toISOString().split('T')[0],
        usageCount: 0,
        averageScore: 0,
      };
      setTemplates(prev => [newTemplate, ...prev]);
      toast.current?.show({
        severity: 'success',
        summary: 'Created',
        detail: 'Test template created successfully',
        life: 3000,
      });
    }

    setDialogVisible(false);
  };

  const deleteTemplate = (template: TestTemplate) => {
    confirmDialog({
      message: `Are you sure you want to delete "${template.name}"?`,
      header: 'Delete Test Template',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        setTemplates(prev => prev.filter(t => t.id !== template.id));
        toast.current?.show({
          severity: 'success',
          summary: 'Deleted',
          detail: 'Test template deleted successfully',
          life: 3000,
        });
      },
    });
  };

  const toggleTemplateStatus = (template: TestTemplate) => {
    setTemplates(prev => prev.map(t => 
      t.id === template.id ? { ...t, isActive: !t.isActive } : t
    ));
    toast.current?.show({
      severity: 'info',
      summary: template.isActive ? 'Deactivated' : 'Activated',
      detail: `${template.name} has been ${template.isActive ? 'deactivated' : 'activated'}`,
      life: 3000,
    });
  };

  const handleTopicAdd = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && topicInput.trim()) {
      e.preventDefault();
      if (!formData.topics?.includes(topicInput.trim())) {
        setFormData(prev => ({
          ...prev,
          topics: [...(prev.topics || []), topicInput.trim()],
        }));
      }
      setTopicInput('');
    }
  };

  const handleTopicRemove = (topic: string) => {
    setFormData(prev => ({
      ...prev,
      topics: prev.topics?.filter(t => t !== topic) || [],
    }));
  };

  // Table templates
  const statusBody = (row: TestTemplate) => {
    return (
      <Tag 
        value={row.isActive ? 'Active' : 'Inactive'} 
        severity={row.isActive ? 'success' : 'secondary'}
        icon={row.isActive ? 'pi pi-check-circle' : 'pi pi-times-circle'}
        className="status-tag"
      />
    );
  };

  const distributionBody = (row: TestTemplate) => {
    return (
      <div className="distribution-cell">
        <div className="distribution-item">
          <span className="distribution-label">Easy</span>
          <ProgressBar 
            value={row.difficultyDistribution.easy} 
            showValue={true}
            className="distribution-bar easy"
          />
        </div>
        <div className="distribution-item">
          <span className="distribution-label">Medium</span>
          <ProgressBar 
            value={row.difficultyDistribution.medium} 
            showValue={true}
            className="distribution-bar medium"
          />
        </div>
        <div className="distribution-item">
          <span className="distribution-label">Hard</span>
          <ProgressBar 
            value={row.difficultyDistribution.hard} 
            showValue={true}
            className="distribution-bar hard"
          />
        </div>
      </div>
    );
  };

  const topicsBody = (row: TestTemplate) => {
    return (
      <div className="topics-cell">
        {row.topics.slice(0, 3).map(topic => (
          <Chip key={topic} label={topic} className="topic-chip" />
        ))}
        {row.topics.length > 3 && (
          <span className="more-topics">+{row.topics.length - 3}</span>
        )}
      </div>
    );
  };

  const actionsBody = (row: TestTemplate) => {
    return (
      <div className="table-actions">
        <Button
          icon="pi pi-pencil"
          severity="info"
          text
          rounded
          size="small"
          onClick={() => openEditTemplate(row)}
          tooltip="Edit"
          tooltipOptions={{ position: 'top' }}
        />
        <Button
          icon={row.isActive ? 'pi pi-pause' : 'pi pi-play'}
          severity={row.isActive ? 'warning' : 'success'}
          text
          rounded
          size="small"
          onClick={() => toggleTemplateStatus(row)}
          tooltip={row.isActive ? 'Deactivate' : 'Activate'}
          tooltipOptions={{ position: 'top' }}
        />
        <Button
          icon="pi pi-trash"
          severity="danger"
          text
          rounded
          size="small"
          onClick={() => deleteTemplate(row)}
          tooltip="Delete"
          tooltipOptions={{ position: 'top' }}
        />
      </div>
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className={`test-builder ${animateIn ? 'fade-in' : ''}`}>
      <Toast ref={toast} />
      <ConfirmDialog />

      {/* ========== HEADER ========== */}
      <div className="builder-header">
        <div className="header-left">
          <div className="header-icon">
            <i className="pi pi-wrench" />
          </div>
          <div className="header-text">
            <h1 className="page-title">Test Builder</h1>
            <p className="page-subtitle">
              Create and manage custom test templates
            </p>
          </div>
        </div>
        <div className="header-actions">
          <Badge 
            value={`${templates.filter(t => t.isActive).length} active`} 
            severity="info"
            className="status-badge"
          />
          <Button
            label="Create Test"
            icon="pi pi-plus"
            className="btn-primary"
            onClick={openNewTemplate}
          />
        </div>
      </div>

      {/* ========== STATS ========== */}
      <div className="builder-stats">
        {stats.map((stat) => (
          <div key={stat.label} className="stat-card">
            <div className={`stat-icon ${stat.color}`}>
              <i className={stat.icon} />
            </div>
            <div className="stat-content">
              <span className="stat-label">{stat.label}</span>
              <span className="stat-value">{stat.value}</span>
            </div>
          </div>
        ))}
      </div>

      {/* ========== FILTERS ========== */}
      <div className="filters-section">
        <div className="filters-wrapper">
          <div className="search-wrapper">
            <i className="pi pi-search search-icon" />
            <InputText
              placeholder="Search test templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
          <Dropdown
            value={examFilter}
            options={[{ label: 'All Exams', value: null }, ...EXAM_OPTIONS]}
            onChange={(e) => setExamFilter(e.value)}
            placeholder="Filter by Exam"
            className="filter-dropdown"
            showClear
          />
        </div>
        <div className="filter-results">
          <span className="results-count">
            Showing {filteredTemplates.length} of {templates.length} templates
          </span>
        </div>
      </div>

      {/* ========== TEMPLATES TABLE ========== */}
      <Card className="table-card">
        <DataTable
          value={filteredTemplates}
          size="small"
          stripedRows
          className="templates-table"
          scrollable
          scrollHeight="500px"
          paginator
          rows={5}
          rowsPerPageOptions={[5, 10, 25]}
        >
          <Column 
            header="#" 
            body={(_, options) => options.rowIndex + 1}
            style={{ width: '50px' }}
          />
          <Column 
            field="name" 
            header="Test Name" 
            style={{ minWidth: '180px' }}
            body={(row) => (
              <div className="name-cell">
                <div className="name-text">{row.name}</div>
                <div className="name-desc">{row.description}</div>
              </div>
            )}
          />
          <Column 
            header="Topics" 
            body={topicsBody} 
            style={{ minWidth: '150px' }} 
          />
          <Column 
            field="exam" 
            header="Exam" 
            style={{ width: '80px' }}
            body={(row) => (
              <Tag value={row.exam} className="exam-tag" />
            )}
          />
          <Column 
            header="Distribution" 
            body={distributionBody} 
            style={{ minWidth: '180px' }} 
          />
          <Column 
            field="totalQuestions" 
            header="Qs" 
            style={{ width: '60px' }}
            body={(row) => (
              <span className="questions-count">{row.totalQuestions}</span>
            )}
          />
          <Column 
            field="timeLimit" 
            header="Time" 
            style={{ width: '70px' }}
            body={(row) => `${row.timeLimit}m`}
          />
          <Column 
            header="Status" 
            body={statusBody} 
            style={{ width: '100px' }} 
          />
          <Column 
            header="Actions" 
            body={actionsBody} 
            style={{ width: '120px' }} 
          />
        </DataTable>
      </Card>

      {/* ========== EDIT/CREATE DIALOG ========== */}
      <Dialog
        header={isEditing ? 'Edit Test Template' : 'Create Test Template'}
        visible={dialogVisible}
        style={{ width: '800px', maxWidth: '95vw' }}
        onHide={() => setDialogVisible(false)}
        className="template-form-dialog"
        closable
      >
        <div className="template-form">
          <div className="form-group">
            <label className="form-label required">Test Name</label>
            <InputText
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Enter test name..."
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label required">Description</label>
            <InputTextarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Describe the test..."
              rows={2}
              className="form-textarea"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Exam</label>
              <Dropdown
                value={formData.exam}
                options={EXAM_OPTIONS}
                onChange={(e) => setFormData(prev => ({ ...prev, exam: e.value }))}
                className="form-dropdown"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Subject</label>
              <Dropdown
                value={formData.subject}
                options={SUBJECT_OPTIONS}
                onChange={(e) => setFormData(prev => ({ ...prev, subject: e.value }))}
                className="form-dropdown"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Topics</label>
            <div className="tags-input-wrapper">
              <InputText
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
                onKeyPress={handleTopicAdd}
                placeholder="Type topic and press Enter..."
                className="tags-input"
              />
              <div className="tags-container">
                {formData.topics?.map(topic => (
                  <Chip
                    key={topic}
                    label={topic}
                    removable
                    onRemove={() => handleTopicRemove(topic)}
                    className="topic-tag"
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Total Questions</label>
              <InputText
                type="number"
                value={formData.totalQuestions?.toString()}
                onChange={(e) => setFormData(prev => ({ ...prev, totalQuestions: parseInt(e.target.value) || 30 }))}
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Time Limit (minutes)</label>
              <InputText
                type="number"
                value={formData.timeLimit?.toString()}
                onChange={(e) => setFormData(prev => ({ ...prev, timeLimit: parseInt(e.target.value) || 45 }))}
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Passing Score (%)</label>
            <InputText
              type="number"
              value={formData.passingScore?.toString()}
              onChange={(e) => setFormData(prev => ({ ...prev, passingScore: parseInt(e.target.value) || 60 }))}
              className="form-input"
              min="0"
              max="100"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Difficulty Distribution</label>
            <div className="distribution-sliders">
              <div className="slider-item">
                <span className="slider-label">Easy</span>
                <Slider
                  value={formData.difficultyDistribution?.easy}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    difficultyDistribution: {
                      ...prev.difficultyDistribution!,
                      easy: e.value as number,
                    },
                  }))}
                  className="difficulty-slider"
                  min={0}
                  max={100}
                  step={5}
                />
                <span className="slider-value">{formData.difficultyDistribution?.easy}%</span>
              </div>
              <div className="slider-item">
                <span className="slider-label">Medium</span>
                <Slider
                  value={formData.difficultyDistribution?.medium}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    difficultyDistribution: {
                      ...prev.difficultyDistribution!,
                      medium: e.value as number,
                    },
                  }))}
                  className="difficulty-slider"
                  min={0}
                  max={100}
                  step={5}
                />
                <span className="slider-value">{formData.difficultyDistribution?.medium}%</span>
              </div>
              <div className="slider-item">
                <span className="slider-label">Hard</span>
                <Slider
                  value={formData.difficultyDistribution?.hard}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    difficultyDistribution: {
                      ...prev.difficultyDistribution!,
                      hard: e.value as number,
                    },
                  }))}
                  className="difficulty-slider"
                  min={0}
                  max={100}
                  step={5}
                />
                <span className="slider-value">{formData.difficultyDistribution?.hard}%</span>
              </div>
            </div>
            <div className="distribution-total">
              Total: {Object.values(formData.difficultyDistribution || { easy: 0, medium: 0, hard: 0 }).reduce((a, b) => a + b, 0)}%
              {Object.values(formData.difficultyDistribution || { easy: 0, medium: 0, hard: 0 }).reduce((a, b) => a + b, 0) !== 100 && (
                <span className="distribution-warning"> (Should be 100%)</span>
              )}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Status</label>
            <ToggleButton
              onLabel="Active"
              offLabel="Inactive"
              onIcon="pi pi-check"
              offIcon="pi pi-times"
              checked={formData.isActive || false}
              onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.value }))}
              className="status-toggle"
            />
          </div>

          <div className="form-actions">
            <Button
              label="Cancel"
              icon="pi pi-times"
              onClick={() => setDialogVisible(false)}
              className="p-button-text"
            />
            <Button
              label={isEditing ? 'Update Template' : 'Create Template'}
              icon={isEditing ? 'pi pi-save' : 'pi pi-plus'}
              className="btn-primary"
              onClick={saveTemplate}
            />
          </div>
        </div>
      </Dialog>
    </div>
  );
};

export default TestBuilder;