// pages/admin/QuestionManagement.tsx
import React, { useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Tag } from 'primereact/tag';
import { Dialog } from 'primereact/dialog';
import { Toolbar } from 'primereact/toolbar';

const mockQuestions = [
  { id: 1, text: 'What is the SI unit of force?', subject: 'Physics', difficulty: 'Easy', status: 'Published', exam: 'JEE' },
  { id: 2, text: 'Which organelle is known as the powerhouse of the cell?', subject: 'Biology', difficulty: 'Medium', status: 'Draft', exam: 'NEET' },
  { id: 3, text: 'Solve: ∫x² dx', subject: 'Mathematics', difficulty: 'Hard', status: 'Published', exam: 'JEE' },
];

const QuestionManagement: React.FC = () => {
  const [questions] = useState(mockQuestions);
  const [globalFilter, setGlobalFilter] = useState('');
  const [selected, setSelected] = useState<any>(null);
  const [showDialog, setShowDialog] = useState(false);

  const difficultyBody = (row: any) => {
    const map: any = { Easy: 'success', Medium: 'warning', Hard: 'danger' };
    return <Tag value={row.difficulty} severity={map[row.difficulty]} />;
  };

  const statusBody = (row: any) => (
    <Tag value={row.status} severity={row.status === 'Published' ? 'success' : 'secondary'} />
  );

  const actionBody = (row: any) => (
    <div className="flex gap-2">
      <Button icon="pi pi-pencil" rounded text severity="info" onClick={() => { setSelected(row); setShowDialog(true); }} />
      <Button icon="pi pi-eye" rounded text severity="secondary" />
      <Button icon="pi pi-trash" rounded text severity="danger" />
    </div>
  );

  const leftToolbar = (
    <div className="flex gap-2">
      <Button label="New Question" icon="pi pi-plus" onClick={() => { setSelected(null); setShowDialog(true); }} />
      <Button label="Bulk Upload" icon="pi pi-upload" severity="secondary" onClick={() => window.location.href = '/admin/bulk-upload'} />
    </div>
  );

  const rightToolbar = (
    <span className="p-input-icon-left">
      <i className="pi pi-search" />
      <InputText placeholder="Search questions..." value={globalFilter} onChange={(e) => setGlobalFilter(e.target.value)} />
    </span>
  );

  return (
    <div className="p-4">
      <h1 className="text-3xl font-bold mb-4">Question Management</h1>

      <Toolbar className="mb-4" left={leftToolbar} right={rightToolbar} />

      <DataTable
        value={questions}
        paginator
        rows={10}
        globalFilter={globalFilter}
        emptyMessage="No questions found"
        stripedRows
        selectionMode="single"
      >
        <Column field="id" header="ID" sortable style={{ width: '80px' }} />
        <Column field="text" header="Question" sortable style={{ maxWidth: '400px' }} />
        <Column field="subject" header="Subject" sortable />
        <Column field="exam" header="Exam" sortable />
        <Column field="difficulty" header="Difficulty" body={difficultyBody} sortable />
        <Column field="status" header="Status" body={statusBody} sortable />
        <Column body={actionBody} header="Actions" style={{ width: '150px' }} />
      </DataTable>

      <Dialog
        visible={showDialog}
        onHide={() => setShowDialog(false)}
        header={selected ? 'Edit Question' : 'New Question'}
        style={{ width: '600px' }}
        modal
      >
        <p className="m-0 text-color-secondary">
          Form for creating/editing question will go here (options, correct answer, explanation, image URLs, etc.)
        </p>
        <div className="flex justify-content-end gap-2 mt-4">
          <Button label="Cancel" text onClick={() => setShowDialog(false)} />
          <Button label="Save" onClick={() => setShowDialog(false)} />
        </div>
      </Dialog>
    </div>
  );
};

export default QuestionManagement;