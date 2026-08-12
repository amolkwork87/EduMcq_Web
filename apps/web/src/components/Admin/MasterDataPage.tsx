import React, { useState, useEffect, useRef } from 'react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { InputNumber } from 'primereact/inputnumber';
import { Dropdown } from 'primereact/dropdown';
import { ToggleButton } from 'primereact/togglebutton';
import { Tree } from 'primereact/tree';
import type { TreeNode } from 'primereact/treenode';
import { TabView, TabPanel } from 'primereact/tabview';
import { Toast } from 'primereact/toast';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { Tag } from 'primereact/tag';
import { apiClient } from '../../services/apiClient';
import '../../styles/MasterDataPage.css';
import type { Standard, Subject,Exam,Topic, ThinkingSkill, Concept,HierarchyData } from '../../models/types';

// ── Types ──
//interface Exam { id: string; name: string; slug: string; description?: string; logoUrl?: string; isActive: boolean; displayOrder: number; createdAt: string; }
//interface Standard { id: string; examId: string; name: string; slug: string; displayOrder: number; isActive: boolean; createdAt: string; }
//interface Subject { id: string; examId: string; name: string; slug: string; displayOrder: number; isActive: boolean; createdAt: string; }
//interface Topic { id: string; subjectId: string; parentId?: string; name: string; slug: string; depthLevel: number; displayOrder: number; isActive: boolean; createdAt: string; children?: Topic[]; }
//interface ThinkingSkill { id: string; name: string; slug: string; description?: string; category: string; displayOrder: number; isActive: boolean; createdAt: string; }
//interface Concept { id: string; topicId: string; name: string; slug?: string; description?: string; displayOrder: number; isActive: boolean; createdAt: string; }
//interface HierarchyData { exam: Exam; standards: Standard[]; subjects: SubjectWithTopics[]; }
interface SubjectWithTopics { subject: Subject; topics: Topic[]; }

type EntityType = 'exams' | 'standards' | 'subjects' | 'topics' | 'thinking-skills' | 'concepts';

const MasterDataPage: React.FC = () => {
  const toast = useRef<Toast>(null);
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(false);

  // Data states
  const [exams, setExams] = useState<Exam[]>([]);
  const [standards, setStandards] = useState<Standard[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [skills, setSkills] = useState<ThinkingSkill[]>([]);
  const [concepts, setConcepts] = useState<Concept[]>([]);

  // Selected for cascading
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);

  // Dialog states
  const [dialogVisible, setDialogVisible] = useState(false);
  const [dialogMode, setDialogMode] = useState<'create' | 'edit'>('create');
  const [editingEntity, setEditingEntity] = useState<string>('');
  const [formData, setFormData] = useState<Record<string, any>>({});

  // ── Load Data ──
  useEffect(() => { loadExams(); loadSkills(); }, []);
  useEffect(() => { if (selectedExam) { loadStandards(selectedExam.id); loadSubjects(selectedExam.id); } }, [selectedExam]);
  useEffect(() => { if (selectedSubject) loadTopics(selectedSubject.id); }, [selectedSubject]);
  useEffect(() => { if (selectedTopic) loadConcepts(selectedTopic.id); }, [selectedTopic]);

  const loadExams = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/admin/exams');
      setExams(res.data);
    } catch (err) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: 'Failed to load exams' });
    } finally { setLoading(false); }
  };

  const loadStandards = async (examId: string) => {
    try {
      const res = await apiClient.get(`/admin/exams/${examId}/standards`);
      setStandards(res.data);
    } catch (err) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: 'Failed to load standards' });
    }
  };

  const loadSubjects = async (examId: string) => {
    try {
      const res = await apiClient.get(`/admin/exams/${examId}/subjects`);
      setSubjects(res.data);
    } catch (err) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: 'Failed to load subjects' });
    }
  };

  const loadTopics = async (subjectId: string) => {
    try {
      const res = await apiClient.get(`/admin/subjects/${subjectId}/topics`);
      setTopics(res.data);
    } catch (err) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: 'Failed to load topics' });
    }
  };

  const loadSkills = async () => {
    try {
      const res = await apiClient.get('/admin/masterdata/thinking-skills');
      setSkills(res.data);
    } catch (err) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: 'Failed to load skills' });
    }
  };

  const loadConcepts = async (topicId: string) => {
    try {
      const res = await apiClient.get(`/admin/topics/${topicId}/concepts`);
      setConcepts(res.data);
    } catch (err) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: 'Failed to load concepts' });
    }
  };

  // ── CRUD Operations ──
  const openCreateDialog = (entity: EntityType) => {
    setDialogMode('create');
    setEditingEntity(entity);
    setFormData({ isActive: true, displayOrder: 0 });
    setDialogVisible(true);
  };

  const openEditDialog = (entity: EntityType, data: any) => {
    setDialogMode('edit');
    setEditingEntity(entity);
    setFormData({ ...data });
    setDialogVisible(true);
  };

  const handleSave = async () => {
    try {
      let url = '';
      let method: 'post' | 'put' = 'post';
      const payload = { ...formData };

      switch (editingEntity) {
        case 'exams':
          url = dialogMode === 'create' ? '/admin/exams' : `/admin/exams/${formData.id}`;
          method = dialogMode === 'create' ? 'post' : 'put';
          break;
        case 'standards':
          if (!selectedExam) { toast.current?.show({ severity: 'warn', detail: 'Select an exam first' }); return; }
          url = dialogMode === 'create' 
            ? `/admin/exams/${selectedExam.id}/standards` 
            : `/admin/standards/${formData.id}`;
          method = dialogMode === 'create' ? 'post' : 'put';
          break;
        case 'subjects':
          if (!selectedExam) { toast.current?.show({ severity: 'warn', detail: 'Select an exam first' }); return; }
          url = dialogMode === 'create' 
            ? `/admin/exams/${selectedExam.id}/subjects` 
            : `/admin/subjects/${formData.id}`;
          method = dialogMode === 'create' ? 'post' : 'put';
          break;
        case 'topics':
          if (!selectedSubject) { toast.current?.show({ severity: 'warn', detail: 'Select a subject first' }); return; }
          url = dialogMode === 'create' 
            ? `/admin/subjects/${selectedSubject.id}/topics` 
            : `/admin/topics/${formData.id}`;
          method = dialogMode === 'create' ? 'post' : 'put';
          break;
        case 'thinking-skills':
          url = dialogMode === 'create' ? '/admin/masterdata/thinking-skills' : `/admin/masterdata/thinking-skills/${formData.id}`;
          method = dialogMode === 'create' ? 'post' : 'put';
          break;
        case 'concepts':
          if (!selectedTopic) { toast.current?.show({ severity: 'warn', detail: 'Select a topic first' }); return; }
          url = dialogMode === 'create' 
            ? `/admin/topics/${selectedTopic.id}/concepts` 
            : `/admin/concepts/${formData.id}`;
          method = dialogMode === 'create' ? 'post' : 'put';
          break;
      }

      if (method === 'post') {
        await apiClient.post(url, payload);
      } else {
        await apiClient.put(url, payload);
      }

      toast.current?.show({ severity: 'success', summary: 'Success', detail: `${editingEntity} ${dialogMode}d` });
      setDialogVisible(false);
      refreshData();
    } catch (err: any) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: err.response?.data?.error || 'Operation failed' });
    }
  };

  const handleDelete = (entity: EntityType, id: string, name: string) => {
    confirmDialog({
      message: `Delete "${name}"?`,
      header: 'Confirm Delete',
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          const urlMap: Record<string, string> = {
            'exams': `/admin/exams/${id}`,
            'standards': `/admin/standards/${id}`,
            'subjects': `/admin/subjects/${id}`,
            'topics': `/admin/topics/${id}`,
            'thinking-skills': `/admin/masterdata/thinking-skills/${id}`,
            'concepts': `/admin/concepts/${id}`,
          };
          await apiClient.delete(urlMap[entity]);
          toast.current?.show({ severity: 'success', summary: 'Deleted', detail: `"${name}" deleted` });
          refreshData();
        } catch (err) {
          toast.current?.show({ severity: 'error', summary: 'Error', detail: 'Delete failed' });
        }
      }
    });
  };

  const refreshData = () => {
    loadExams();
    if (selectedExam) { loadStandards(selectedExam.id); loadSubjects(selectedExam.id); }
    if (selectedSubject) loadTopics(selectedSubject.id);
    if (selectedTopic) loadConcepts(selectedTopic.id);
    loadSkills();
  };

  // ── Render Helpers ──
  const statusBody = (rowData: any) => (
    <Tag value={rowData.isActive ? 'Active' : 'Inactive'} severity={rowData.isActive ? 'success' : 'danger'} />
  );

  const actionsBody = (rowData: any, entity: EntityType) => (
    <div className="flex gap-2">
      <Button icon="pi pi-pencil" text size="small" onClick={() => openEditDialog(entity, rowData)} tooltip="Edit" />
      <Button icon="pi pi-trash" text severity="danger" size="small" onClick={() => handleDelete(entity, rowData.id, rowData.name)} tooltip="Delete" />
    </div>
  );

  // ── Dialog Content ──
  const renderDialogContent = () => {
    const isExam = editingEntity === 'exams';
    const isStandard = editingEntity === 'standards';
    const isSubject = editingEntity === 'subjects';
    const isTopic = editingEntity === 'topics';
    const isSkill = editingEntity === 'thinking-skills';
    const isConcept = editingEntity === 'concepts';

    return (
      <div className="flex flex-column gap-3">
        <div className="field">
          <label>Name *</label>
          <InputText value={formData.name || ''} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full" />
        </div>

        {(isExam || isStandard || isSubject || isTopic || isSkill || isConcept) && (
          <div className="field">
            <label>Slug (auto-generated if empty)</label>
            <InputText value={formData.slug || ''} onChange={e => setFormData({ ...formData, slug: e.target.value })} className="w-full" placeholder="leave-empty-for-auto" />
          </div>
        )}

        {(isExam || isSkill || isConcept) && (
          <div className="field">
            <label>Description</label>
            <InputTextarea value={formData.description || ''} onChange={e => setFormData({ ...formData, description: e.target.value })} rows={3} className="w-full" />
          </div>
        )}

        {isExam && (
          <div className="field">
            <label>Logo URL</label>
            <InputText value={formData.logoUrl || ''} onChange={e => setFormData({ ...formData, logoUrl: e.target.value })} className="w-full" />
          </div>
        )}

        {isTopic && selectedSubject && (
          <div className="field">
            <label>Parent Topic (optional)</label>
            <Dropdown
              value={formData.parentId || null}
              options={[{ label: 'None (Root Topic)', value: null }, ...topics.filter(t => t.id !== formData.id).map(t => ({ label: t.name, value: t.id }))]}
              onChange={e => setFormData({ ...formData, parentId: e.value })}
              className="w-full"
              placeholder="Select parent (optional)"
            />
          </div>
        )}

        {isSkill && (
          <div className="field">
            <label>Category</label>
            <Dropdown
              value={formData.category || 'cognitive'}
              options={[
                { label: 'Cognitive', value: 'cognitive' },
                { label: 'Affective', value: 'affective' },
                { label: 'Psychomotor', value: 'psychomotor' }
              ]}
              onChange={e => setFormData({ ...formData, category: e.value })}
              className="w-full"
            />
          </div>
        )}

        <div className="field">
          <label>Display Order</label>
          <InputNumber value={formData.displayOrder || 0} onValueChange={e => setFormData({ ...formData, displayOrder: e.value })} className="w-full" />
        </div>

        <div className="field">
          <label>Active</label>
          <ToggleButton checked={formData.isActive ?? true} onChange={e => setFormData({ ...formData, isActive: e.value })} onLabel="Active" offLabel="Inactive" />
        </div>
      </div>
    );
  };

  // ── Tree Builder for Topics ──
  const buildTopicTree = (topicList: Topic[]): TreeNode[] => {
    const map = new Map<string, TreeNode>();
    topicList.forEach(t => {
      map.set(t.id, {
        key: t.id,
        label: t.name,
        data: t,
        icon: t.depthLevel === 1 ? 'pi pi-folder' : 'pi pi-file',
        children: []
      });
    });
    const roots: TreeNode[] = [];
    topicList.forEach(t => {
      const node = map.get(t.id)!;
      if (t.parentId && map.has(t.parentId)) {
        map.get(t.parentId)!.children = map.get(t.parentId)!.children || [];
        map.get(t.parentId)!.children!.push(node);
      } else {
        roots.push(node);
      }
    });
    return roots;
  };

  return (
    <div className="master-data-page">
      <Toast ref={toast} />
      <ConfirmDialog />

      <div className="md-header">
        <div>
          <h2>Master Data Management</h2>
          <p>Manage exams, classes, subjects, topics, skills, and concepts</p>
        </div>
      </div>

      <TabView activeIndex={activeTab} onTabChange={e => setActiveTab(e.index)}>
        {/* ── Exams ── */}
        <TabPanel header="Exams" leftIcon="pi pi-building">
          <Card>
            <div className="flex justify-content-between align-items-center mb-3">
              <h3>Exams</h3>
              <Button label="Add Exam" icon="pi pi-plus" onClick={() => openCreateDialog('exams')} />
            </div>
            <DataTable value={exams} size="small" stripedRows loading={loading}>
              <Column field="name" header="Name" sortable />
              <Column field="slug" header="Slug" />
              <Column field="description" header="Description" body={row => <span className="text-sm text-gray-500">{row.description?.substring(0, 50)}...</span>} />
              <Column field="displayOrder" header="Order" sortable style={{ width: '80px' }} />
              <Column field="isActive" header="Status" body={statusBody} style={{ width: '100px' }} />
              <Column body={row => actionsBody(row, 'exams')} style={{ width: '120px' }} />
            </DataTable>
          </Card>
        </TabPanel>

        {/* ── Standards ── */}
        <TabPanel header="Standards" leftIcon="pi pi-graduation-cap">
          <Card>
            <div className="flex gap-3 mb-3 align-items-center">
              <Dropdown
                value={selectedExam}
                options={exams.map(e => ({ label: e.name, value: e }))}
                onChange={e => setSelectedExam(e.value)}
                placeholder="Select Exam"
                className="w-20rem"
              />
              <Button label="Add Standard" icon="pi pi-plus" onClick={() => openCreateDialog('standards')} disabled={!selectedExam} />
            </div>
            <DataTable value={standards} size="small" stripedRows>
              <Column field="name" header="Name" sortable />
              <Column field="slug" header="Slug" />
              <Column field="displayOrder" header="Order" sortable style={{ width: '80px' }} />
              <Column field="isActive" header="Status" body={statusBody} style={{ width: '100px' }} />
              <Column body={row => actionsBody(row, 'standards')} style={{ width: '120px' }} />
            </DataTable>
          </Card>
        </TabPanel>

        {/* ── Subjects ── */}
        <TabPanel header="Subjects" leftIcon="pi pi-book">
          <Card>
            <div className="flex gap-3 mb-3 align-items-center">
              <Dropdown
                value={selectedExam}
                options={exams.map(e => ({ label: e.name, value: e }))}
                onChange={e => setSelectedExam(e.value)}
                placeholder="Select Exam"
                className="w-20rem"
              />
              <Button label="Add Subject" icon="pi pi-plus" onClick={() => openCreateDialog('subjects')} disabled={!selectedExam} />
            </div>
            <DataTable value={subjects} size="small" stripedRows>
              <Column field="name" header="Name" sortable />
              <Column field="slug" header="Slug" />
              <Column field="displayOrder" header="Order" sortable style={{ width: '80px' }} />
              <Column field="isActive" header="Status" body={statusBody} style={{ width: '100px' }} />
              <Column body={row => actionsBody(row, 'subjects')} style={{ width: '120px' }} />
            </DataTable>
          </Card>
        </TabPanel>

        {/* ── Topics ── */}
        <TabPanel header="Topics" leftIcon="pi pi-sitemap">
          <Card>
            <div className="flex gap-3 mb-3 align-items-center flex-wrap">
              <Dropdown
                value={selectedExam}
                options={exams.map(e => ({ label: e.name, value: e }))}
                onChange={e => { setSelectedExam(e.value); setSelectedSubject(null); setSelectedTopic(null); }}
                placeholder="Select Exam"
                className="w-15rem"
              />
              <Dropdown
                value={selectedSubject}
                options={subjects.map(s => ({ label: s.name, value: s }))}
                onChange={e => { setSelectedSubject(e.value); setSelectedTopic(null); }}
                placeholder="Select Subject"
                className="w-15rem"
                disabled={!selectedExam}
              />
              <Button label="Add Topic" icon="pi pi-plus" onClick={() => openCreateDialog('topics')} disabled={!selectedSubject} />
            </div>
            {selectedSubject ? (
              <Tree value={buildTopicTree(topics)} className="topic-tree" selectionMode="single"
                onSelect={e => setSelectedTopic(e.node.data as Topic)}
                onUnselect={() => setSelectedTopic(null)}
              />
            ) : (
              <div className="text-center p-5 text-gray-500">Select a subject to view topics</div>
            )}
          </Card>
        </TabPanel>

        {/* ── Thinking Skills ── */}
        <TabPanel header="Thinking Skills" leftIcon="pi pi-lightbulb">
          <Card>
            <div className="flex justify-content-between align-items-center mb-3">
              <h3>Thinking Skills</h3>
              <Button label="Add Skill" icon="pi pi-plus" onClick={() => openCreateDialog('thinking-skills')} />
            </div>
            <DataTable value={skills} size="small" stripedRows>
              <Column field="name" header="Name" sortable />
              <Column field="slug" header="Slug" />
              <Column field="category" header="Category" body={row => <Tag value={row.category} severity="info" size="small" />} />
              <Column field="description" header="Description" body={row => <span className="text-sm text-gray-500">{row.description?.substring(0, 50)}...</span>} />
              <Column field="displayOrder" header="Order" sortable style={{ width: '80px' }} />
              <Column field="isActive" header="Status" body={statusBody} style={{ width: '100px' }} />
              <Column body={row => actionsBody(row, 'thinking-skills')} style={{ width: '120px' }} />
            </DataTable>
          </Card>
        </TabPanel>

        {/* ── Concepts ── */}
        <TabPanel header="Concepts" leftIcon="pi pi-tag">
          <Card>
            <div className="flex gap-3 mb-3 align-items-center flex-wrap">
              <Dropdown
                value={selectedExam}
                options={exams.map(e => ({ label: e.name, value: e }))}
                onChange={e => { setSelectedExam(e.value); setSelectedSubject(null); setSelectedTopic(null); }}
                placeholder="Select Exam"
                className="w-15rem"
              />
              <Dropdown
                value={selectedSubject}
                options={subjects.map(s => ({ label: s.name, value: s }))}
                onChange={e => { setSelectedSubject(e.value); setSelectedTopic(null); }}
                placeholder="Select Subject"
                className="w-15rem"
                disabled={!selectedExam}
              />
              <Dropdown
                value={selectedTopic}
                options={topics.filter(t => !t.parentId).map(t => ({ label: t.name, value: t }))}
                onChange={e => setSelectedTopic(e.value)}
                placeholder="Select Topic"
                className="w-15rem"
                disabled={!selectedSubject}
              />
              <Button label="Add Concept" icon="pi pi-plus" onClick={() => openCreateDialog('concepts')} disabled={!selectedTopic} />
            </div>
            <DataTable value={concepts} size="small" stripedRows>
              <Column field="name" header="Name" sortable />
              <Column field="slug" header="Slug" />
              <Column field="description" header="Description" body={row => <span className="text-sm text-gray-500">{row.description?.substring(0, 50)}...</span>} />
              <Column field="displayOrder" header="Order" sortable style={{ width: '80px' }} />
              <Column field="isActive" header="Status" body={statusBody} style={{ width: '100px' }} />
              <Column body={row => actionsBody(row, 'concepts')} style={{ width: '120px' }} />
            </DataTable>
          </Card>
        </TabPanel>
      </TabView>

      {/* ── Create/Edit Dialog ── */}
      <Dialog
        header={`${dialogMode === 'create' ? 'Add' : 'Edit'} ${editingEntity.replace('-', ' ')}`}
        visible={dialogVisible}
        style={{ width: '500px' }}
        onHide={() => setDialogVisible(false)}
        footer={
          <div className="flex justify-content-end gap-2">
            <Button label="Cancel" icon="pi pi-times" outlined onClick={() => setDialogVisible(false)} />
            <Button label="Save" icon="pi pi-check" onClick={handleSave} />
          </div>
        }
      >
        {renderDialogContent()}
      </Dialog>
    </div>
  );
};

export default MasterDataPage;