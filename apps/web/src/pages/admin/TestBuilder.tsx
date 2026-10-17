// pages/admin/TestBuilder.tsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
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
import { Checkbox } from 'primereact/checkbox';
import { Tooltip } from 'primereact/tooltip';

import { mockTestApi } from '../../services/mockTestService';
import type {
  TestTemplate,
  QuestionListItem,
  Lookup,
} from '../../services/mockTestService';

import '../../styles/TestBuilder.css';

interface PickerFilters {
  examId: string | null;
  standardId: string | null;
  subjectId: string | null;
  topicId: string | null;
  difficulty: string | null;
  search: string;
  notUsedOnly: boolean;
}

const DEFAULT_PICKER_FILTERS: PickerFilters = {
  examId: null,
  standardId: null,
  subjectId: null,
  topicId: null,
  difficulty: null,
  search: '',
  notUsedOnly: false,
};

const EMPTY_TEMPLATE: Partial<TestTemplate> = {
  name: '',
  description: '',
  examId: null,
  standardId: null,
  subjectId: null,
  totalQuestions: 0,
  timeLimit: 45,
  passingScore: 60,
  difficultyEasyPct: 30,
  difficultyMediumPct: 50,
  difficultyHardPct: 20,
  isActive: true,
  questionIds: [],
};

const TestBuilder: React.FC = () => {
  const toast = useRef<Toast>(null);

  // ---------- master state ----------
  const [templates, setTemplates] = useState<TestTemplate[]>([]);
  const [loading, setLoading] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [examFilter, setExamFilter] = useState<string | null>(null);

  // ---------- lookups (for the FORM) ----------
  const [exams, setExams] = useState<Lookup[]>([]);
  const [standards, setStandards] = useState<Lookup[]>([]);
  const [subjects, setSubjects] = useState<Lookup[]>([]);

  // ---------- lookups (for the PICKER) ----------
  const [pickerStandards, setPickerStandards] = useState<Lookup[]>([]);
  const [pickerSubjects, setPickerSubjects] = useState<Lookup[]>([]);

  // ---------- dialog state ----------
  const [dialogVisible, setDialogVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] =
    useState<Partial<TestTemplate>>({ ...EMPTY_TEMPLATE });

  // ---------- question picker ----------
  const [showPicker, setShowPicker] = useState(false);
  const [questionFilters, setQuestionFilters] = useState<PickerFilters>({
    ...DEFAULT_PICKER_FILTERS,
  });
  const [availableQuestions, setAvailableQuestions] = useState<QuestionListItem[]>(
    [],
  );
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<string[]>([]);
  const [pickerLoading, setPickerLoading] = useState(false);

  // =================== LOAD TEMPLATES ===================
  const loadTemplates = useCallback(async () => {
    setLoading(true);
    try {
      setTemplates(await mockTestApi.getAll());
    } catch {
      toast.current?.show({
        severity: 'error',
        summary: 'Load failed',
        detail: 'Could not load test templates.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setAnimateIn(true);
    loadTemplates();
  }, [loadTemplates]);

  // =================== INITIAL EXAMS ===================
  useEffect(() => {
    mockTestApi
      .getExams()
      .then(setExams)
      .catch(() => setExams([]));
  }, []);

  // =================== FORM CASCADE: exam → standards + subjects ===================
  useEffect(() => {
    if (!formData.examId) {
      setStandards([]);
      setSubjects([]);
      return;
    }
    let cancelled = false;
    Promise.all([
      mockTestApi.getStandards(formData.examId),
      mockTestApi.getSubjects(formData.examId),
    ]).then(([std, sub]) => {
      if (cancelled) return;
      setStandards(std);
      setSubjects(sub);
    });
    return () => {
      cancelled = true;
    };
  }, [formData.examId]);

  // =================== PICKER CASCADE: exam → standards + subjects ===================
  useEffect(() => {
    if (!showPicker) return;
    let cancelled = false;
    Promise.all([
      mockTestApi.getStandards(questionFilters.examId ?? undefined),
      mockTestApi.getSubjects(questionFilters.examId ?? undefined),
    ]).then(([std, sub]) => {
      if (cancelled) return;
      setPickerStandards(std);
      setPickerSubjects(sub);
    });
    return () => {
      cancelled = true;
    };
  }, [showPicker, questionFilters.examId]);

  // =================== LOAD QUESTIONS WHEN PICKER IS OPEN ===================
  useEffect(() => {
    if (!showPicker) return;
    let cancelled = false;
    (async () => {
      setPickerLoading(true);
      try {
        const data = await mockTestApi.filterQuestions({
          examId: questionFilters.examId,
          standardId: questionFilters.standardId,
          subjectId: questionFilters.subjectId,
          topicId: questionFilters.topicId,
          difficulty: questionFilters.difficulty,
          search: questionFilters.search || null,
          notUsedOnly: questionFilters.notUsedOnly,
        });
        if (!cancelled) setAvailableQuestions(data);
      } catch {
        if (!cancelled) {
          toast.current?.show({
            severity: 'error',
            summary: 'Load failed',
            detail: 'Could not load questions.',
          });
          setAvailableQuestions([]);
        }
      } finally {
        if (!cancelled) setPickerLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [showPicker, questionFilters]);

  // =================== FILTERED TEMPLATES ===================
  const filteredTemplates = templates.filter((t) => {
    const q = searchQuery.toLowerCase();
    const matchSearch =
      t.name.toLowerCase().includes(q) ||
      (t.description ?? '').toLowerCase().includes(q);
    const matchExam = !examFilter || t.examId === examFilter;
    return matchSearch && matchExam;
  });

  // =================== CRUD ===================
  const openNewTemplate = () => {
    setFormData({ ...EMPTY_TEMPLATE, questionIds: [] });
    setSelectedQuestionIds([]);
    setEditingId(null);
    setIsEditing(false);
    setDialogVisible(true);
  };

  const openEditTemplate = async (t: TestTemplate) => {
    try {
      const full = await mockTestApi.getById(t.id);
      const ids = full.questionIds ?? [];
      setFormData({
        ...full,
        questionIds: ids,
        totalQuestions: ids.length, // keep in sync with actual questions
      });
      setSelectedQuestionIds(ids);
      setEditingId(full.id);
      setIsEditing(true);
      setDialogVisible(true);
    } catch {
      toast.current?.show({
        severity: 'error',
        summary: 'Load failed',
        detail: 'Could not load template details.',
      });
    }
  };

  const saveTemplate = async () => {
    const questionCount = selectedQuestionIds.length;

    if (!formData.name?.trim()) {
      toast.current?.show({
        severity: 'error',
        summary: 'Validation',
        detail: 'Test name is required',
        life: 3000,
      });
      return;
    }

    if (questionCount === 0) {
      toast.current?.show({
        severity: 'warn',
        summary: 'No questions',
        detail: 'Add at least one question',
        life: 3000,
      });
      return;
    }

    const distTotal =
      (formData.difficultyEasyPct ?? 0) +
      (formData.difficultyMediumPct ?? 0) +
      (formData.difficultyHardPct ?? 0);

    if (distTotal !== 100) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Distribution',
        detail: 'Difficulty distribution must total 100%',
        life: 3000,
      });
      return;
    }

    const payload: Partial<TestTemplate> = {
      ...formData,
      name: formData.name.trim(),
      questionIds: selectedQuestionIds,
      totalQuestions: questionCount,
    };

    try {
      if (isEditing && editingId) {
        await mockTestApi.update(editingId, payload);
        toast.current?.show({ severity: 'success', summary: 'Updated' });
      } else {
        await mockTestApi.create(payload);
        toast.current?.show({ severity: 'success', summary: 'Created' });
      }
      setDialogVisible(false);
      loadTemplates();
    } catch {
      toast.current?.show({
        severity: 'error',
        summary: 'Save failed',
        detail: 'Could not save template.',
      });
    }
  };

  const deleteTemplate = (t: TestTemplate) => {
    confirmDialog({
      message: `Delete "${t.name}"?`,
      header: 'Confirm',
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await mockTestApi.remove(t.id);
          toast.current?.show({ severity: 'success', summary: 'Deleted' });
          loadTemplates();
        } catch {
          toast.current?.show({
            severity: 'error',
            summary: 'Delete failed',
          });
        }
      },
    });
  };

  const toggleTemplateStatus = async (t: TestTemplate) => {
    try {
      await mockTestApi.toggle(t.id);
      loadTemplates();
    } catch {
      toast.current?.show({ severity: 'error', summary: 'Toggle failed' });
    }
  };

  // =================== QUESTION PICKER ===================
  const openPicker = () => {
    // Re-sync selection from the form every time the picker opens,
    // so a cancelled previous session doesn't leak.
    setSelectedQuestionIds(formData.questionIds ?? []);
    setQuestionFilters({
      ...DEFAULT_PICKER_FILTERS,
      examId: formData.examId ?? null,
      standardId: formData.standardId ?? null,
      subjectId: formData.subjectId ?? null,
    });
    setShowPicker(true);
  };

  const confirmPicker = () => {
    setFormData((prev) => ({
      ...prev,
      questionIds: selectedQuestionIds,
      totalQuestions: selectedQuestionIds.length,
    }));
    setShowPicker(false);
  };

  const cancelPicker = () => {
    // Restore to whatever the form currently holds
    setSelectedQuestionIds(formData.questionIds ?? []);
    setShowPicker(false);
  };

  const selectAllFiltered = () => {
    setSelectedQuestionIds((prev) => {
      const merged = new Set(prev);
      availableQuestions.forEach((q) => merged.add(q.id));
      return [...merged];
    });
  };

  const clearAllSelection = () => {
    setSelectedQuestionIds([]);
  };

  // =================== TABLE CELL TEMPLATES ===================
  const statusBody = (row: TestTemplate) => (
    <Tag
      value={row.isActive ? 'Active' : 'Inactive'}
      severity={row.isActive ? 'success' : 'secondary'}
      icon={row.isActive ? 'pi pi-check-circle' : 'pi pi-times-circle'}
      className="status-tag"
    />
  );

  const distributionBody = (row: TestTemplate) => (
    <div className="distribution-cell">
      {(
        [
          ['Easy', row.difficultyEasyPct, 'easy'],
          ['Medium', row.difficultyMediumPct, 'medium'],
          ['Hard', row.difficultyHardPct, 'hard'],
        ] as const
      ).map(([label, value, cls]) => (
        <div className="distribution-item" key={cls}>
          <span className="distribution-label">{label}</span>
          <ProgressBar
            value={value}
            showValue
            className={`distribution-bar ${cls}`}
          />
        </div>
      ))}
    </div>
  );

  const actionsBody = (row: TestTemplate) => (
    <div className="table-actions">
      <Button
        icon="pi pi-pencil"
        severity="info"
        text
        rounded
        size="small"
        onClick={() => openEditTemplate(row)}
        tooltip="Edit"
      />
      <Button
        icon={row.isActive ? 'pi pi-pause' : 'pi pi-play'}
        severity={row.isActive ? 'warning' : 'success'}
        text
        rounded
        size="small"
        onClick={() => toggleTemplateStatus(row)}
        tooltip={row.isActive ? 'Deactivate' : 'Activate'}
      />
      <Button
        icon="pi pi-trash"
        severity="danger"
        text
        rounded
        size="small"
        onClick={() => deleteTemplate(row)}
        tooltip="Delete"
      />
    </div>
  );

  const stats = [
    {
      label: 'Total Tests',
      value: templates.length,
      icon: 'pi pi-file',
      color: 'blue',
    },
    {
      label: 'Active Tests',
      value: templates.filter((t) => t.isActive).length,
      icon: 'pi pi-check-circle',
      color: 'green',
    },
    {
      label: 'Total Uses',
      value: templates.reduce((a, t) => a + (t.usageCount || 0), 0),
      icon: 'pi pi-play',
      color: 'orange',
    },
    {
      label: 'Avg Score',
      value: templates.length
        ? `${Math.round(
            templates.reduce(
              (a, t) => a + Number(t.averageScore || 0),
              0,
            ) / templates.length,
          )}%`
        : '0%',
      icon: 'pi pi-chart-bar',
      color: 'purple',
    },
  ];

  // =================== RENDER ===================
  return (
    <div className={`test-builder ${animateIn ? 'fade-in' : ''}`}>
      <Toast ref={toast} />
      <ConfirmDialog />
      <Tooltip target=".usage-badge" />

      {/* ============ HEADER ============ */}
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
            value={`${templates.filter((t) => t.isActive).length} active`}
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

      {/* ============ STATS ============ */}
      <div className="builder-stats">
        {stats.map((s) => (
          <div key={s.label} className="stat-card">
            <div className={`stat-icon ${s.color}`}>
              <i className={s.icon} />
            </div>
            <div className="stat-content">
              <span className="stat-label">{s.label}</span>
              <span className="stat-value">{s.value}</span>
            </div>
          </div>
        ))}
      </div>

      {/* ============ FILTERS ============ */}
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
            options={[
              { label: 'All Exams', value: null },
              ...exams.map((e) => ({ label: e.name, value: e.id })),
            ]}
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

      {/* ============ TEMPLATE TABLE ============ */}
      <Card className="table-card">
        <DataTable
          value={filteredTemplates}
          loading={loading}
          size="small"
          stripedRows
          className="templates-table"
          scrollable
          scrollHeight="500px"
          paginator
          rows={5}
          rowsPerPageOptions={[5, 10, 25]}
        >
          <Column header="#" body={(_, o) => o.rowIndex + 1} style={{ width: '50px' }} />
          <Column
            field="name"
            header="Test Name"
            style={{ minWidth: '200px' }}
            body={(row) => (
              <div className="name-cell">
                <div className="name-text">{row.name}</div>
                <div className="name-desc">{row.description}</div>
              </div>
            )}
          />
          <Column
            header="Exam / Std / Subject"
            style={{ minWidth: '160px' }}
            body={(row) => (
              <div className="meta-cell">
                <Tag value={row.examName ?? '-'} className="exam-tag" />
                <span className="meta-sub">
                  {row.standardName} · {row.subjectName}
                </span>
              </div>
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
          <Column header="Status" body={statusBody} style={{ width: '100px' }} />
          <Column header="Actions" body={actionsBody} style={{ width: '120px' }} />
        </DataTable>
      </Card>

      {/* ============ CREATE / EDIT DIALOG ============ */}
      <Dialog
        header={isEditing ? 'Edit Test Template' : 'Create Test Template'}
        visible={dialogVisible}
        style={{ width: '820px', maxWidth: '95vw' }}
        onHide={() => setDialogVisible(false)}
        className="template-form-dialog"
        closable
      >
        <div className="template-form">
          <div className="form-group">
            <label className="form-label required">Test Name</label>
            <InputText
              value={formData.name ?? ''}
              onChange={(e) =>
                setFormData((p) => ({ ...p, name: e.target.value }))
              }
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label required">Description</label>
            <InputTextarea
              value={formData.description ?? ''}
              onChange={(e) =>
                setFormData((p) => ({ ...p, description: e.target.value }))
              }
              rows={2}
              className="form-textarea"
            />
          </div>

          {/* Exam + Standard */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Exam</label>
              <Dropdown
                value={formData.examId}
                options={exams.map((e) => ({ label: e.name, value: e.id }))}
                onChange={(e) =>
                  setFormData((p) => ({
                    ...p,
                    examId: e.value,
                    standardId: null,
                    subjectId: null,
                  }))
                }
                className="form-dropdown"
                placeholder="Select exam"
                showClear
              />
            </div>
            <div className="form-group">
              <label className="form-label">Standard</label>
              <Dropdown
                value={formData.standardId}
                options={standards.map((s) => ({ label: s.name, value: s.id }))}
                onChange={(e) =>
                  setFormData((p) => ({
                    ...p,
                    standardId: e.value,
                    subjectId: null, // cascade reset
                  }))
                }
                className="form-dropdown"
                placeholder="Select standard"
                disabled={!formData.examId}
                showClear
              />
            </div>
          </div>

          {/* Subject + Time Limit */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Subject</label>
              <Dropdown
                value={formData.subjectId}
                options={subjects.map((s) => ({ label: s.name, value: s.id }))}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, subjectId: e.value }))
                }
                className="form-dropdown"
                placeholder="Select subject"
                showClear
              />
            </div>
            <div className="form-group">
              <label className="form-label">Time Limit (min)</label>
              <InputText
                type="number"
                value={String(formData.timeLimit ?? 45)}
                onChange={(e) =>
                  setFormData((p) => ({
                    ...p,
                    timeLimit: parseInt(e.target.value) || 45,
                  }))
                }
                className="form-input"
              />
            </div>
          </div>

          {/* Passing Score + Picker trigger */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Passing Score (%)</label>
              <InputText
                type="number"
                value={String(formData.passingScore ?? 60)}
                onChange={(e) =>
                  setFormData((p) => ({
                    ...p,
                    passingScore: parseInt(e.target.value) || 60,
                  }))
                }
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Selected Questions</label>
              <div className="questions-picker-trigger">
                <span className="questions-count-text">
                  {selectedQuestionIds.length} question(s) selected
                </span>
                <Button
                  label="Pick Questions"
                  icon="pi pi-list"
                  size="small"
                  onClick={openPicker}
                />
              </div>
            </div>
          </div>

          {/* Difficulty Distribution */}
          <div className="form-group">
            <label className="form-label">Difficulty Distribution</label>
            <div className="distribution-sliders">
              {(
                [
                  ['Easy', 'difficultyEasyPct'],
                  ['Medium', 'difficultyMediumPct'],
                  ['Hard', 'difficultyHardPct'],
                ] as const
              ).map(([label, key]) => (
                <div className="slider-item" key={key}>
                  <span className="slider-label">{label}</span>
                  <Slider
                    value={formData[key] ?? 0}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, [key]: e.value as number }))
                    }
                    className="difficulty-slider"
                    min={0}
                    max={100}
                    step={5}
                  />
                  <span className="slider-value">{formData[key]}%</span>
                </div>
              ))}
            </div>
            <div className="distribution-total">
              Total:{' '}
              {(formData.difficultyEasyPct ?? 0) +
                (formData.difficultyMediumPct ?? 0) +
                (formData.difficultyHardPct ?? 0)}
              %
              {(formData.difficultyEasyPct ?? 0) +
                (formData.difficultyMediumPct ?? 0) +
                (formData.difficultyHardPct ?? 0) !==
                100 && (
                <span className="distribution-warning"> (Should be 100%)</span>
              )}
            </div>
          </div>

          {/* Status */}
          <div className="form-group">
            <label className="form-label">Status</label>
            <ToggleButton
              onLabel="Active"
              offLabel="Inactive"
              onIcon="pi pi-check"
              offIcon="pi pi-times"
              checked={!!formData.isActive}
              onChange={(e) =>
                setFormData((p) => ({ ...p, isActive: e.value }))
              }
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

      {/* ============ QUESTION PICKER DIALOG ============ */}
      <Dialog
        header="Select Questions"
        visible={showPicker}
        style={{ width: '1100px', maxWidth: '96vw' }}
        onHide={cancelPicker}
        className="question-picker-dialog"
        maximizable
      >
        {/* Filters */}
        <div className="picker-filters">
          <Dropdown
            value={questionFilters.examId}
            options={[
              { label: 'All Exams', value: null },
              ...exams.map((e) => ({ label: e.name, value: e.id })),
            ]}
            onChange={(e) =>
              setQuestionFilters((p) => ({
                ...p,
                examId: e.value,
                standardId: null,
                subjectId: null,
              }))
            }
            placeholder="Exam"
            className="picker-dropdown"
            showClear
          />
          <Dropdown
            value={questionFilters.standardId}
            options={[
              { label: 'All Standards', value: null },
              ...pickerStandards.map((s) => ({ label: s.name, value: s.id })),
            ]}
            onChange={(e) =>
              setQuestionFilters((p) => ({
                ...p,
                standardId: e.value,
                subjectId: null, // cascade reset
              }))
            }
            placeholder="Standard"
            className="picker-dropdown"
            showClear
          />
          <Dropdown
            value={questionFilters.subjectId}
            options={[
              { label: 'All Subjects', value: null },
              ...pickerSubjects.map((s) => ({ label: s.name, value: s.id })),
            ]}
            onChange={(e) =>
              setQuestionFilters((p) => ({ ...p, subjectId: e.value }))
            }
            placeholder="Subject"
            className="picker-dropdown"
            showClear
          />
          <Dropdown
            value={questionFilters.difficulty}
            options={[
              { label: 'All Difficulties', value: null },
              { label: 'Easy', value: 'easy' },
              { label: 'Medium', value: 'medium' },
              { label: 'Hard', value: 'hard' },
            ]}
            onChange={(e) =>
              setQuestionFilters((p) => ({ ...p, difficulty: e.value }))
            }
            placeholder="Difficulty"
            className="picker-dropdown"
            showClear
          />

          <div className="not-used-filter">
            <Checkbox
              inputId="notUsedOnly"
              checked={questionFilters.notUsedOnly}
              onChange={(e) =>
                setQuestionFilters((p) => ({
                  ...p,
                  notUsedOnly: e.checked ?? false,
                }))
              }
            />
            <label htmlFor="notUsedOnly" className="not-used-label">
              Only unused questions
            </label>
          </div>

          <div className="search-wrapper" style={{ flex: 1 }}>
            <i className="pi pi-search search-icon" />
            <InputText
              placeholder="Search question text..."
              value={questionFilters.search}
              onChange={(e) =>
                setQuestionFilters((p) => ({ ...p, search: e.target.value }))
              }
              className="search-input"
            />
          </div>
        </div>

        {/* Summary + bulk actions */}
        <div className="picker-summary">
          <span>
            {availableQuestions.length} question(s) found ·{' '}
            <strong>{selectedQuestionIds.length} selected</strong>
          </span>
          <div className="picker-bulk-actions">
            <Button
              label="Select all filtered"
              icon="pi pi-check-square"
              size="small"
              text
              onClick={selectAllFiltered}
              disabled={availableQuestions.length === 0}
            />
            <Button
              label="Clear all"
              icon="pi pi-times"
              size="small"
              text
              severity="danger"
              onClick={clearAllSelection}
              disabled={selectedQuestionIds.length === 0}
            />
          </div>
        </div>

        {/* Questions table — THE FIX */}
        <DataTable
          value={availableQuestions}
          loading={pickerLoading}
          size="small"
          scrollable
          scrollHeight="420px"
          stripedRows
          selectionMode="multiple"
          selection={availableQuestions.filter((q) =>
            selectedQuestionIds.includes(q.id),
          )}
          onSelectionChange={(e) => {
            const visibleSelected = (e.value as QuestionListItem[]).map(
              (q) => q.id,
            );
            const visibleIds = new Set(availableQuestions.map((q) => q.id));
            // Preserve selections that are currently filtered out
            const offScreenSelected = selectedQuestionIds.filter(
              (id) => !visibleIds.has(id),
            );
            setSelectedQuestionIds([
              ...offScreenSelected,
              ...visibleSelected,
            ]);
          }}
          dataKey="id"
          className="picker-table"
        >
          <Column selectionMode="multiple" headerStyle={{ width: '3rem' }} />
          <Column
            header="Question"
            body={(row) => (
              <div className="q-text-cell">
                <div className="q-text">{row.text}</div>
                <div className="q-meta">
                  {row.topicName && (
                    <Tag value={row.topicName} className="topic-tag" />
                  )}
                  {row.conceptName && (
                    <span className="q-concept">{row.conceptName}</span>
                  )}
                </div>
              </div>
            )}
          />
          <Column
            header="Difficulty"
            style={{ width: '100px' }}
            body={(row) => (
              <Tag
                value={row.difficulty ?? '-'}
                severity={
                  row.difficulty === 'easy'
                    ? 'success'
                    : row.difficulty === 'medium'
                    ? 'warning'
                    : 'danger'
                }
              />
            )}
          />
          <Column
            header="Usage in other tests"
            style={{ width: '220px' }}
            body={(row) =>
              row.usageCount > 0 ? (
                <div
                  className="usage-badge"
                  data-pr-tooltip={row.usedInTests?.join(', ') || ''}
                >
                  <Tag
                    severity="warning"
                    icon="pi pi-replay"
                    value={`Used in ${row.usageCount} test(s)`}
                  />
                </div>
              ) : (
                <Tag
                  severity="success"
                  icon="pi pi-check"
                  value="Not used yet"
                />
              )
            }
          />
        </DataTable>

        {/* Picker footer */}
        <div className="form-actions">
          <Button
            label="Cancel"
            icon="pi pi-times"
            onClick={cancelPicker}
            className="p-button-text"
          />
          <Button
            label={`Add ${selectedQuestionIds.length} Question(s)`}
            icon="pi pi-check"
            className="btn-primary"
            onClick={confirmPicker}
            disabled={selectedQuestionIds.length === 0}
          />
        </div>
      </Dialog>
    </div>
  );
};

export default TestBuilder;