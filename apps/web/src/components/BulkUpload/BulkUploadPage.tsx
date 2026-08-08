import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Tag } from 'primereact/tag';
import { ProgressBar } from 'primereact/progressbar';
import { Message } from 'primereact/message';
import { Toast } from 'primereact/toast';
import { Divider } from 'primereact/divider';
import { Steps } from 'primereact/steps';
import { Dialog } from 'primereact/dialog';
import { Chip } from 'primereact/chip';
import { Tooltip } from 'primereact/tooltip';
import { Paginator } from 'primereact/paginator';
import { bulkUploadService, type UploadFormat } from '../../services/bulkUploadService';
import type { BulkUploadResponse, UploadJobStatus, ParsedQuestionRow } from '../../models/types';
import '../../styles/BulkUpload.css';

// Lazy load KaTeX
const LatexRenderer = React.lazy(() => import('./LatexRenderer'));

type Phase = 'select' | 'parsing' | 'preview' | 'uploading' | 'done';

const STEPS = [
  { label: 'Upload File' },
  { label: 'Preview' },
  { label: 'Done' },
];

const DIFFICULTY_MAP: Record<number, { label: string; severity: 'success' | 'warning' | 'danger' }> = {
  1: { label: 'Easy', severity: 'success' },
  2: { label: 'Medium', severity: 'warning' },
  3: { label: 'Hard', severity: 'danger' },
};

const PAGE_SIZE = 100;

const BulkUploadPage: React.FC = () => {
  const toast = useRef<Toast>(null);

  const [phase, setPhase] = useState<Phase>('select');
  const [activeStep, setActiveStep] = useState(0);
  const [format] = useState<UploadFormat>('TEXT_TEXT');
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  
  // Optimized state for large datasets
  const [allParsedRows, setAllParsedRows] = useState<ParsedQuestionRow[]>([]);
  const [displayRows, setDisplayRows] = useState<ParsedQuestionRow[]>([]);
  const [parseErrors, setParseErrors] = useState<{ row: number; message: string }[]>([]);
  const [duplicateHashes, setDuplicateHashes] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Pagination
  const [first, setFirst] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(PAGE_SIZE);
  const [currentPageRows, setCurrentPageRows] = useState<ParsedQuestionRow[]>([]);
  
  // Progress tracking
  const [parseProgress, setParseProgress] = useState({ current: 0, total: 0, percentage: 0 });
  const [uploadProgress, setUploadProgress] = useState(0);
  const [jobStatus, setJobStatus] = useState<UploadJobStatus | null>(null);
  const [uploadResult, setUploadResult] = useState<BulkUploadResponse | null>(null);
  
  // UI state
  const [errorDialogVisible, setErrorDialogVisible] = useState(false);
  const [selectedRow, setSelectedRow] = useState<ParsedQuestionRow | null>(null);
  const [detailDialogVisible, setDetailDialogVisible] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);


// Add this helper at the top of BulkUploadPage.tsx
const getImageUrl = (value: any): string => {
  if (!value) return '';
  
  // If it's a string, return it
  if (typeof value === 'string') return value;
  
  // If it's an ExcelJS cell value object
  if (typeof value === 'object') {
    // Check for text property
    if (value.text) return String(value.text).trim();
    // Check for richText
    if (value.richText && Array.isArray(value.richText)) {
      return value.richText.map((item: any) => item.text || '').join('');
    }
    // Check for result property
    if (value.result) return String(value.result).trim();
    // Check for hyperlink
    if (value.hyperlink) return String(value.hyperlink).trim();
  }
  
  // Fallback: convert to string and hope for the best
  return String(value).trim();
};

// Also add helper for safely getting text
const getSafeText = (value: any): string => {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'object') {
    if (value.text) return String(value.text).trim();
    if (value.richText && Array.isArray(value.richText)) {
      return value.richText.map((item: any) => item.text || '').join('');
    }
    if (value.result) return String(value.result).trim();
  }
  return String(value).trim();
};

  // Update current page when data or pagination changes
  useEffect(() => {
    const start = first;
    const end = Math.min(first + rowsPerPage, allParsedRows.length);
    setCurrentPageRows(allParsedRows.slice(start, end));
  }, [allParsedRows, first, rowsPerPage]);

  // Also update display rows for the DataTable
  useEffect(() => {
    setDisplayRows(currentPageRows);
  }, [currentPageRows]);

  /* ── File handling with chunked parsing ── */
  const handleFiles = useCallback(
    async (files: FileList | null) => {
      if (!files || files.length === 0) return;
      const file = files[0];

      if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
        toast.current?.show({ severity: 'error', summary: 'Invalid File', detail: 'Please upload an Excel (.xlsx) file', life: 4000 });
        return;
      }

      setSelectedFile(file);
      setPhase('parsing');
      setIsProcessing(true);
      setParseErrors([]);
      setAllParsedRows([]);
      setDisplayRows([]);
      setFirst(0);

      try {
        const result = await bulkUploadService.parseExcelInChunks(
          file, 
          format,
          (processed, total) => {
            const percentage = Math.round((processed / total) * 100);
            setParseProgress({ current: processed, total, percentage });
          }
        );

        // Set all rows
        setAllParsedRows(result.rows);
        
        // Set first page
        const initialRows = result.rows.slice(0, PAGE_SIZE);
        setDisplayRows(initialRows);
        setCurrentPageRows(initialRows);
        setParseErrors(result.errors);

        // Detect duplicates in background
        setTimeout(async () => {
          try {
            const { duplicateHashes: dupes } = await bulkUploadService.detectDuplicatesBatch(result.rows);
            setDuplicateHashes(dupes);
            if (dupes.length > 0) {
              toast.current?.show({
                severity: 'warn',
                summary: 'Duplicates Found',
                detail: `${dupes.length} duplicate questions detected`,
                life: 5000,
              });
            }
          } catch (err) {
            console.error('Duplicate detection error:', err);
          }
        }, 100);

        if (result.errors.length > 0) {
          toast.current?.show({
            severity: 'warn',
            summary: 'Parse Warnings',
            detail: `${result.errors.length} rows had errors and were skipped`,
            life: 5000,
          });
        } else if (result.rows.length === 0) {
          toast.current?.show({
            severity: 'error',
            summary: 'No Data Found',
            detail: 'The file appears to be empty.',
            life: 5000,
          });
          setPhase('select');
          setIsProcessing(false);
          return;
        } else {
          toast.current?.show({
            severity: 'success',
            summary: 'File Parsed',
            detail: `${result.rows.length} questions ready`,
            life: 3000,
          });
        }

        setPhase('preview');
        setActiveStep(1);
      } catch (err) {
        console.error('Parse error:', err);
        toast.current?.show({
          severity: 'error',
          summary: 'Parse Failed',
          detail: 'Could not read the file. Please check the format.',
          life: 5000,
        });
        setPhase('select');
      } finally {
        setIsProcessing(false);
      }
    },
    [format]
  );

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  };

  /* ── Pagination ── */
  const onPageChange = (event: any) => {
    setFirst(event.first);
    setRowsPerPage(event.rows);
  };

  /* ── Submit upload in batches ── */
  const handleSubmit = async () => {
    if (allParsedRows.length === 0) return;

    setPhase('uploading');
    setActiveStep(2);
    setUploadProgress(0);
    setIsProcessing(true);

    try {
      const result = await bulkUploadService.submitBulkUploadBatched(
        allParsedRows,
        format,
        duplicateHashes,
        500,
        (processed, total) => {
          const percentage = Math.round((processed / total) * 100);
          setUploadProgress(percentage);
        }
      );

      setUploadResult(result);
      setUploadProgress(100);
      setPhase('done');
      setActiveStep(2);
      
      toast.current?.show({
        severity: result.failureCount === 0 ? 'success' : 'warn',
        summary: result.failureCount === 0 ? 'Upload Complete' : 'Partial Upload',
        detail: `${result.successCount} added, ${result.failureCount} failed`,
        life: 5000,
      });
    } catch (err) {
      toast.current?.show({
        severity: 'error',
        summary: 'Upload Failed',
        detail: 'Please try again',
        life: 5000,
      });
      setPhase('preview');
      setActiveStep(1);
    } finally {
      setIsProcessing(false);
    }
  };

  /* ── Reset ── */
  const handleReset = () => {
    bulkUploadService.cancel();
    setPhase('select');
    setActiveStep(0);
    setSelectedFile(null);
    setAllParsedRows([]);
    setDisplayRows([]);
    setCurrentPageRows([]);
    setParseErrors([]);
    setDuplicateHashes([]);
    setUploadProgress(0);
    setJobStatus(null);
    setUploadResult(null);
    setParseProgress({ current: 0, total: 0, percentage: 0 });
    setFirst(0);
    setSelectedRow(null);
    setDetailDialogVisible(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  /* ── View Detail ── */
  const viewDetail = (row: ParsedQuestionRow) => {
    setSelectedRow(row);
    setDetailDialogVisible(true);
  };

  /* ── Table column templates ── */
  const difficultyTemplate = (row: ParsedQuestionRow) => {
    const diff = DIFFICULTY_MAP[row.difficulty] || { label: 'Unknown', severity: 'warning' };
    return <Tag value={diff.label} severity={diff.severity} />;
  };

  const questionTextTemplate = (row: ParsedQuestionRow) => {
  // Safely get question text
  const getSafeText = (value: any): string => {
    if (!value) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'object') {
      if (value.text) return String(value.text).trim();
      if (value.richText && Array.isArray(value.richText)) {
        return value.richText.map((item: any) => item.text || '').join('');
      }
      if (value.result) return String(value.result).trim();
    }
    return String(value).trim();
  };

  const getImageUrl = (value: any): string => {
    if (!value) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'object') {
      if (value.text) return String(value.text).trim();
      if (value.richText && Array.isArray(value.richText)) {
        return value.richText.map((item: any) => item.text || '').join('');
      }
      if (value.result) return String(value.result).trim();
    }
    return String(value).trim();
  };

  const text = getSafeText(row.questionText) || '[Image-based question]';
  const imageUrl = getImageUrl(row.questionImageUrl);
  
  return (
    <div className="question-cell">
      {imageUrl && (
        <img 
          src={imageUrl} 
          alt="Question diagram" 
          className="question-thumbnail"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
      )}
      <LatexRenderer 
        content={text} 
        maxLength={80}
        className="question-latex"
      />
    </div>
  );
};

  const choicesTemplate = (row: ParsedQuestionRow) => {
  // Use the helper functions to safely get values
  const getImageUrl = (value: any): string => {
    if (!value) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'object') {
      if (value.text) return String(value.text).trim();
      if (value.richText && Array.isArray(value.richText)) {
        return value.richText.map((item: any) => item.text || '').join('');
      }
      if (value.result) return String(value.result).trim();
    }
    return String(value).trim();
  };

  const getSafeText = (value: any): string => {
    if (!value) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'object') {
      if (value.text) return String(value.text).trim();
      if (value.richText && Array.isArray(value.richText)) {
        return value.richText.map((item: any) => item.text || '').join('');
      }
      if (value.result) return String(value.result).trim();
    }
    return String(value).trim();
  };

  const options = [
    { 
      label: 'A', 
      text: getSafeText(row.optionA_Text), 
      image: getImageUrl(row.optionA_ImageUrl) 
    },
    { 
      label: 'B', 
      text: getSafeText(row.optionB_Text), 
      image: getImageUrl(row.optionB_ImageUrl) 
    },
    { 
      label: 'C', 
      text: getSafeText(row.optionC_Text), 
      image: getImageUrl(row.optionC_ImageUrl) 
    },
    { 
      label: 'D', 
      text: getSafeText(row.optionD_Text), 
      image: getImageUrl(row.optionD_ImageUrl) 
    },
  ];

  return (
    <div className="choices-preview">
      {options.map((opt) => {
        const isCorrect = opt.label === row.correctOption;
        // Check if this is an image option
        const isImageOption = opt.image && opt.image.length > 0;
        const displayText = isImageOption ? '[Image]' : (opt.text || '');
        const shortText = displayText.length > 25 ? displayText.substring(0, 25) + '…' : displayText;
        
        return (
          <div key={opt.label} className={`choice-item ${isCorrect ? 'correct' : ''}`}>
            <span className="choice-label">{opt.label}.</span>
            {isImageOption ? (
              <img 
                src={opt.image} 
                alt={`Option ${opt.label}`} 
                className="choice-image"
                onError={(e) => {
                  // Fallback if image fails to load
                  (e.target as HTMLImageElement).style.display = 'none';
                  const parent = (e.target as HTMLImageElement).parentElement;
                  if (parent) {
                    const fallback = document.createElement('span');
                    fallback.textContent = '[Image URL]';
                    fallback.className = 'choice-image-fallback';
                    parent.appendChild(fallback);
                  }
                }}
              />
            ) : (
              <LatexRenderer 
                content={opt.text || ''} 
                maxLength={25}
              />
            )}
            {isCorrect && <i className="pi pi-check correct-icon" />}
          </div>
        );
      })}
    </div>
  );
};

  const hierarchyTemplate = (row: ParsedQuestionRow) => {
    return (
      <div className="hierarchy-cell">
        <div><span className="hierarchy-label">Exam:</span> {row.exam || '-'}</div>
        <div><span className="hierarchy-label">Class:</span> {row.class || '-'}</div>
        <div><span className="hierarchy-label">Topic:</span> {row.topic || '-'}</div>
      </div>
    );
  };

  const viewDetailsTemplate = (row: ParsedQuestionRow) => {
    return (
      <Button
        icon="pi pi-eye"
        text
        rounded
        size="small"
        onClick={() => viewDetail(row)}
        tooltip="View full details"
        tooltipOptions={{ position: 'top' }}
        className="p-review-btn"
      />
    );
  };

  /* ── Detail Dialog ── */
  const renderDetailDialog = () => {
    if (!selectedRow) return null;

    const options = [
  { label: 'A', text: getSafeText(selectedRow.optionA_Text), image: getImageUrl(selectedRow.optionA_ImageUrl) },
  { label: 'B', text: getSafeText(selectedRow.optionB_Text), image: getImageUrl(selectedRow.optionB_ImageUrl) },
  { label: 'C', text: getSafeText(selectedRow.optionC_Text), image: getImageUrl(selectedRow.optionC_ImageUrl) },
  { label: 'D', text: getSafeText(selectedRow.optionD_Text), image: getImageUrl(selectedRow.optionD_ImageUrl) },
];

    return (
      <Dialog
        header="Question Details"
        visible={detailDialogVisible}
        style={{ width: '700px', maxWidth: '90vw' }}
        onHide={() => setDetailDialogVisible(false)}
        className="detail-dialog"
      >
        <div className="detail-content">
          <div className="detail-section">
            <h4>Hierarchy</h4>
            <div className="detail-grid">
              <div><strong>Exam:</strong> {selectedRow.exam || '-'}</div>
              <div><strong>Class:</strong> {selectedRow.class || '-'}</div>
              <div><strong>Subject:</strong> {selectedRow.subject || '-'}</div>
              <div><strong>Topic:</strong> {selectedRow.topic || '-'}</div>
              <div><strong>Subtopic:</strong> {selectedRow.subtopic || '-'}</div>
              <div><strong>Concept:</strong> {selectedRow.concept || '-'}</div>
            </div>
          </div>

          <div className="detail-section">
            <h4>Question</h4>
            <div className="detail-question">
              {selectedRow.questionImageUrl && (
                <div className="detail-image">
                  <img src={selectedRow.questionImageUrl} alt="Question" style={{ maxWidth: '100%', maxHeight: '200px' }} />
                </div>
              )}
              <div className="detail-question-text">
                <LatexRenderer content={selectedRow.questionText || '[Image-based question]'} />
              </div>
              {selectedRow.additionalImageUrls && selectedRow.additionalImageUrls.length > 0 && (
                <div className="detail-additional-images">
                  <small>Additional images:</small>
                  <div className="detail-image-thumbs">
                    {selectedRow.additionalImageUrls.map((url, i) => (
                      <img key={i} src={url} alt={`Additional ${i + 1}`} style={{ maxWidth: '80px', maxHeight: '80px' }} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="detail-section">
            <h4>Options</h4>
            <div className="detail-options">
              {options.map((opt) => (
                <div key={opt.label} className={`detail-option ${opt.label === selectedRow.correctOption ? 'correct' : ''}`}>
                  <span className="detail-option-label">{opt.label}.</span>
                  {opt.image ? (
                    <img src={opt.image} alt={`Option ${opt.label}`} style={{ maxWidth: '100px', maxHeight: '100px' }} />
                  ) : (
                    <LatexRenderer content={opt.text || ''} />
                  )}
                  {opt.label === selectedRow.correctOption && (
                    <Tag value="Correct" severity="success" className="ml-2"/>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="detail-section">
            <h4>Metadata</h4>
            <div className="detail-grid">
              <div><strong>Difficulty:</strong> <Tag value={DIFFICULTY_MAP[selectedRow.difficulty]?.label || 'Unknown'} severity={DIFFICULTY_MAP[selectedRow.difficulty]?.severity || 'warning'} /></div>
              <div><strong>Status:</strong> <Tag value={selectedRow.status} severity={selectedRow.status === 'Published' ? 'success' : 'info'} /></div>
              <div><strong>Thinking Skills:</strong> {selectedRow.thinkingSkills?.join(', ') || '-'}</div>
            </div>
          </div>

          {selectedRow.explanation && (
            <div className="detail-section">
              <h4>Explanation</h4>
              <div className="detail-explanation">
                <LatexRenderer content={selectedRow.explanation} />
              </div>
            </div>
          )}
        </div>
      </Dialog>
    );
  };

  /* ── Render ── */
  return (
    <div className="bulk-upload-page">
      <Toast ref={toast} />
      <Tooltip target=".choice-chip" />

      <div className="bulk-header">
        <div>
          <h2>Bulk Question Upload</h2>
          <p>Import up to 10,000 questions from Excel</p>
        </div>
        <Button
          label="Download Template"
          icon="pi pi-download"
          outlined
          onClick={() => bulkUploadService.downloadTemplate(format)}
        />
      </div>

      {/* ── Upload Section with Steps ── */}
      <div className="upload-section">
        {/* Steps - Always shown at the top of upload section */}
        <div className="steps-container">
          <div className="step-dots">
            <span className={`step-dot ${activeStep >= 0 ? 'active' : ''}`}>1</span>
            <span className={`step-line ${activeStep >= 1 ? 'active' : ''}`}></span>
            <span className={`step-dot ${activeStep >= 1 ? 'active' : ''}`}>2</span>
            <span className={`step-line ${activeStep >= 2 ? 'active' : ''}`}></span>
            <span className={`step-dot ${activeStep >= 2 ? 'active' : ''}`}>3</span>
          </div>
          <div className="step-labels">
            <span className={activeStep >= 0 ? 'active' : ''}>Upload</span>
            <span className={activeStep >= 1 ? 'active' : ''}>Preview</span>
            <span className={activeStep >= 2 ? 'active' : ''}>Done</span>
          </div>
        </div>

        {/* Upload and Tips in a row */}
        <div className="upload-row">
          <div className="upload-col">
            <Card className="dropzone-card">
              <div
                className={`dropzone ${dragOver ? 'drag-over' : ''} ${selectedFile ? 'has-file' : ''}`}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls"
                  style={{ display: 'none' }}
                  onChange={(e) => handleFiles(e.target.files)}
                />
                {isProcessing ? (
                  <div className="dropzone-loading">
                    <i className="pi pi-spin pi-spinner" />
                    <p>Parsing file… {parseProgress.percentage}%</p>
                    <small>{parseProgress.current} of {parseProgress.total} rows</small>
                  </div>
                ) : selectedFile ? (
                  <div className="dropzone-file">
                    <i className="pi pi-file-excel" />
                    <p className="file-name">{selectedFile.name}</p>
                    <p className="file-meta">
                      {(selectedFile.size / 1024).toFixed(1)} KB — {allParsedRows.length} questions parsed
                    </p>
                    <Button
                      label="Change File"
                      text
                      size="small"
                      onClick={(e) => { e.stopPropagation(); handleReset(); }}
                    />
                  </div>
                ) : (
                  <div className="dropzone-empty">
                    <i className="pi pi-cloud-upload" />
                    <p>Drag & drop your Excel file here</p>
                    <p className="dropzone-hint">or click to browse — .xlsx only</p>
                  </div>
                )}
              </div>

              {parseErrors.length > 0 && (
                <Message
                  severity="warn"
                  text={`${parseErrors.length} rows had errors`}
                  className="w-full mt-3"
                >
                  <Button
                    label="View errors"
                    link
                    size="small"
                    onClick={() => setErrorDialogVisible(true)}
                  />
                </Message>
              )}
            </Card>
          </div>

          <div className="tips-col">
            <Card className="tips-card" title="How to import">
              <div className="tips-content">
                <div className="tip-item">
                  <div className="tip-number">1</div>
                  <div className="tip-content">
                    <h4>Download Template</h4>
                    <p>Click the "Download Template" button above</p>
                  </div>
                </div>
                <div className="tip-item">
                  <div className="tip-number">2</div>
                  <div className="tip-content">
                    <h4>Fill in Questions</h4>
                    <p>Add questions, options, and metadata</p>
                  </div>
                </div>
                <div className="tip-item">
                  <div className="tip-number">3</div>
                  <div className="tip-content">
                    <h4>Upload & Preview</h4>
                    <p>Drag & drop, preview, and submit</p>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* ── Preview Table ── */}
      {(phase === 'preview' || phase === 'select') && (
        <div className="table-section">
          {phase === 'preview' && allParsedRows.length > 0 ? (
            <Card
              className="preview-card"
              title={
                <span className="preview-title">
                  <span>Question Preview</span>
                  <Chip label={`${allParsedRows.length} questions`} className="ml-2" />
                  {duplicateHashes.length > 0 && (
                    <Chip
                      label={`${duplicateHashes.length} duplicates`}
                      className="ml-2 duplicate-chip"
                      icon="pi pi-exclamation-triangle"
                    />
                  )}
                </span>
              }
            >
              <div className="datatable-wrapper">
                <DataTable
                  value={displayRows}
                  stripedRows
                  size="small"
                  className="preview-datatable"
                  scrollable
                  scrollHeight="500px"
                  style={{ width: '100%' }}
                >
                  <Column field="serialNo" header="#" style={{ minWidth: '50px', maxWidth: '70px', width: '60px' }} />
                  <Column 
                    header="Hierarchy" 
                    body={hierarchyTemplate} 
                    style={{ minWidth: '150px', width: '180px' }} 
                  />
                  <Column 
                    header="Question" 
                    body={questionTextTemplate} 
                    style={{ minWidth: '200px', width: '280px' }} 
                  />
                  <Column 
                    header="Options" 
                    body={choicesTemplate} 
                    style={{ minWidth: '250px', width: '320px' }} 
                  />
                  <Column 
                    header="Diff" 
                    body={difficultyTemplate} 
                    style={{ minWidth: '70px', width: '80px' }} 
                  />
                  <Column 
                    header="" 
                    body={viewDetailsTemplate} 
                    style={{ minWidth: '50px', maxWidth: '70px', width: '60px' }} 
                  />
                </DataTable>
              </div>

              <div className="paginator-wrapper">
                <Paginator
                  first={first}
                  rows={rowsPerPage}
                  totalRecords={allParsedRows.length}
                  rowsPerPageOptions={[50, 100, 200, 500]}
                  onPageChange={onPageChange}
                  template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown CurrentPageReport"
                  currentPageReportTemplate="Showing {first} to {last} of {totalRecords} questions"
                />
              </div>

              <Divider />

              <div className="preview-actions">
                <div className="preview-summary">
                  <span className="preview-stat">
                    <i className="pi pi-check-circle text-green-500" />
                    {allParsedRows.filter(r => r.status === 'Published').length} Published
                  </span>
                  <span className="preview-stat">
                    <i className="pi pi-pencil text-blue-500" />
                    {allParsedRows.filter(r => r.status === 'Draft').length} Draft
                  </span>
                  <span className="preview-stat">
                    <i className="pi pi-chart-bar text-orange-500" />
                    {allParsedRows.filter(r => r.difficulty === 1).length} Easy · 
                    {allParsedRows.filter(r => r.difficulty === 2).length} Med · 
                    {allParsedRows.filter(r => r.difficulty === 3).length} Hard
                  </span>
                </div>
                <div className="preview-actions-right">
                  <Button
                    label="Start Over"
                    icon="pi pi-refresh"
                    outlined
                    severity="secondary"
                    onClick={handleReset}
                  />
                  <Button
                    label={`Upload ${allParsedRows.length} Questions`}
                    icon="pi pi-upload"
                    onClick={handleSubmit}
                    disabled={isProcessing || allParsedRows.length === 0}
                    className="upload-submit-btn"
                  />
                </div>
              </div>
            </Card>
          ) : phase === 'select' && (
            <Card className="placeholder-card">
              <div className="placeholder-content">
                <i className="pi pi-file-excel placeholder-icon" />
                <h3>No File Uploaded Yet</h3>
                <p>Upload an Excel file to preview your questions here</p>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* ── Uploading Phase ── */}
      {phase === 'uploading' && (
        <Card className="uploading-card">
          <div className="uploading-content">
            <i className="pi pi-cloud-upload uploading-icon" />
            <h3>Uploading Questions…</h3>
            <p>Processing in batches of 500</p>
            <ProgressBar value={uploadProgress} className="upload-progressbar" />
            <p className="upload-status-text">
              {uploadProgress}% complete
            </p>
          </div>
        </Card>
      )}

      {/* ── Done Phase ── */}
      {phase === 'done' && uploadResult && (
        <Card className="result-card">
          <div className="result-content">
            <div className={`result-icon ${uploadResult.failureCount === 0 ? 'success' : 'partial'}`}>
              <i className={uploadResult.failureCount === 0 ? 'pi pi-check' : 'pi pi-exclamation-triangle'} />
            </div>
            <h3>{uploadResult.failureCount === 0 ? 'Upload Complete!' : 'Partially Uploaded'}</h3>

            <div className="result-stats">
              <div className="result-stat success">
                <i className="pi pi-check-circle" />
                <span>{uploadResult.successCount} Added</span>
              </div>
              {uploadResult.failureCount > 0 && (
                <div className="result-stat error">
                  <i className="pi pi-times-circle" />
                  <span>{uploadResult.failureCount} Failed</span>
                </div>
              )}
              <div className="result-stat neutral">
                <i className="pi pi-info-circle" />
                <span>{uploadResult.totalProcessed} Total</span>
              </div>
            </div>

            <div className="result-actions">
              <Button
                label="Upload More"
                icon="pi pi-plus"
                onClick={handleReset}
                className="upload-submit-btn"
              />
            </div>
          </div>
        </Card>
      )}

      {/* Error Dialog */}
      <Dialog
        header="Parse Errors"
        visible={errorDialogVisible}
        style={{ width: '560px', maxWidth: '90vw' }}
        onHide={() => setErrorDialogVisible(false)}
      >
        <DataTable value={parseErrors} size="small" stripedRows scrollable scrollHeight="300px">
          <Column field="row" header="Row" style={{ width: '60px' }} />
          <Column field="message" header="Error" />
        </DataTable>
        <div className="mt-3">
          <Button
            label="Close"
            icon="pi pi-times"
            onClick={() => setErrorDialogVisible(false)}
          />
        </div>
      </Dialog>

      {/* Detail Dialog */}
      {renderDetailDialog()}
    </div>
  );
};

export default BulkUploadPage;