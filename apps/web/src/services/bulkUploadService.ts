import * as ExcelJS from 'exceljs';
import { apiClient } from './apiClient';
import type {
  BulkUploadResponse,
  ChoiceRow,
  ApiResponse,
  ParsedQuestionRow,
} from '../models/types';

export type UploadFormat = 'TEXT_TEXT' | 'IMAGE_TEXT' | 'TEXT_IMAGE';

export interface ParseResult {
  rows: ParsedQuestionRow[];
  errors: { row: number; message: string }[];
  totalRows: number;
  parsedCount: number;
  errorCount: number;
}



// Batch processing constants
const BATCH_SIZE = 500; // Process 500 rows at a time
const DISPLAY_BATCH_SIZE = 100; // Show only first 100 rows in preview

class BulkUploadService {
  private abortController: AbortController | null = null;

  /**
   * Download the Excel template for a given format
   */
  async downloadTemplate(format: UploadFormat): Promise<void> {
    const res = await apiClient.get<Blob>(`/admin/questions/template?format=${format}`, {
      responseType: 'blob',
    });
    const url = URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a');
    a.href = url;
    a.download = `EduMCQ_Template_${format}.xlsx`;
    a.click();
    URL.revokeObjectURL(url);
  }

  /**
   * Parse Excel file in chunks with progress reporting
   */
  /**
 * Parse Excel file in chunks with progress reporting
 */
  /**
   * Parse Excel file in chunks with progress reporting
   */
  async parseExcelInChunks(
    file: File,
    format: UploadFormat,
    onProgress?: (processed: number, total: number) => void
  ): Promise<ParseResult> {
    const buffer = await file.arrayBuffer();
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer);

    // Get the "Question Upload" sheet
    let worksheet = workbook.worksheets.find(s => s.name === 'Question Upload');
    if (!worksheet) {
      worksheet = workbook.worksheets[0];
    }

    console.log('Worksheet name:', worksheet.name);
    console.log('Worksheet row count:', worksheet.rowCount);

    // Column mapping
    const COL = {
      S_NO: 1, EXAM: 2, CLASS: 3, SUBJECT: 4, TOPIC: 5, SUBTOPIC: 6,
      CONCEPT: 7, THINKING_SKILLS: 8, DIFFICULTY: 9, QUESTION_TEXT: 10,
      QUESTION_IMAGE_URL: 11, ADDITIONAL_IMAGE_URLS: 12,
      OPTION_A_TEXT: 13, OPTION_A_IMAGE_URL: 14,
      OPTION_B_TEXT: 15, OPTION_B_IMAGE_URL: 16,
      OPTION_C_TEXT: 17, OPTION_C_IMAGE_URL: 18,
      OPTION_D_TEXT: 19, OPTION_D_IMAGE_URL: 20,
      CORRECT_OPTION: 21, EXPLANATION: 22, STATUS: 23,
    };

    // Find header and data start
    let dataStartRow = this.findDataStartRow(worksheet);
    console.log('Data start row:', dataStartRow);

    const allRows: ParsedQuestionRow[] = [];
    const errors: { row: number; message: string }[] = [];
    let processedCount = 0;
    let totalDataRows = 0;

    // First, collect all data rows
    const dataRows: any[] = [];

    worksheet.eachRow((row, rowIndex) => {
      if (rowIndex < dataStartRow) return;

      const serialNo = String(row.getCell(COL.S_NO).value || '').trim();
      const questionText = String(row.getCell(COL.QUESTION_TEXT).value || '').trim();
      const optionA = String(row.getCell(COL.OPTION_A_TEXT).value || '').trim();

      // Debug: Log first few rows
      if (rowIndex <= dataStartRow + 5) {
        console.log(`Row ${rowIndex}: serialNo="${serialNo}", questionText="${questionText?.substring(0, 30)}..."`);
      }

      // Check if this row has any data
      const hasData = serialNo || questionText || optionA;
      if (hasData) {
        dataRows.push({ row, rowIndex, serialNo: parseInt(serialNo) || rowIndex });
      }
    });

    totalDataRows = dataRows.length;
    console.log(`Found ${totalDataRows} data rows out of ${worksheet.rowCount - dataStartRow + 1} rows`);

    // If no data rows found, try scanning all rows
    if (totalDataRows === 0) {
      console.log('No data rows found, scanning all rows...');
      worksheet.eachRow((row, rowIndex) => {
        const questionText = String(row.getCell(COL.QUESTION_TEXT).value || '').trim();
        const optionA = String(row.getCell(COL.OPTION_A_TEXT).value || '').trim();

        if (questionText || optionA) {
          const serialNo = String(row.getCell(COL.S_NO).value || '').trim();
          console.log(`Found data at row ${rowIndex}: serialNo="${serialNo}", questionText="${questionText?.substring(0, 30)}..."`);
          dataRows.push({ row, rowIndex, serialNo: parseInt(serialNo) || rowIndex });
        }
      });
      totalDataRows = dataRows.length;
      console.log(`Found ${totalDataRows} data rows after full scan`);
    }

    // Process in batches
    const BATCH_SIZE = 500;

    for (let i = 0; i < dataRows.length; i += BATCH_SIZE) {
      const batch = dataRows.slice(i, i + BATCH_SIZE);
      console.log(`Processing batch ${Math.floor(i / BATCH_SIZE) + 1}, rows ${i + 1} to ${i + batch.length}`);

      const result = this.processBatch(batch, COL, errors);
      allRows.push(...result);
      processedCount += batch.length;

      if (onProgress) {
        onProgress(processedCount, totalDataRows);
      }
    }

    console.log(`Parsed ${allRows.length} rows with ${errors.length} errors`);

    return {
      rows: allRows,
      errors,
      totalRows: totalDataRows,
      parsedCount: allRows.length,
      errorCount: errors.length,
    };
  }

  /**
   * Find where data starts in the worksheet
   */
  /**
 * Find where data starts in the worksheet
 */
  private findDataStartRow(worksheet: ExcelJS.Worksheet): number {
    let dataStartRow = -1;
    let headerRowIndex = -1;

    // First, try to find the header row
    worksheet.eachRow((row, rowIndex) => {
      if (headerRowIndex !== -1) return; // Already found

      // Check if this row looks like a header
      const firstCell = String(row.getCell(1).value || '').trim();
      const secondCell = String(row.getCell(2).value || '').trim();

      // Look for "S.No." or "S.No" in first cell, or "Exam" in second cell
      if (firstCell === 'S.No.' || firstCell === 'S.No' || firstCell === 'S.No' ||
        firstCell.includes('S.No') || secondCell === 'Exam' || secondCell === 'Exam') {
        headerRowIndex = rowIndex;
        dataStartRow = rowIndex + 1;
        console.log(`Found header at row ${headerRowIndex}, data starts at ${dataStartRow}`);
        return;
      }
    });

    // If no header found, look for first row with a number in column 1
    if (dataStartRow === -1) {
      worksheet.eachRow((row, rowIndex) => {
        if (dataStartRow !== -1) return;

        const firstCell = String(row.getCell(1).value || '').trim();
        // Check if first cell is a number (serial number)
        if (firstCell && !isNaN(Number(firstCell)) && Number(firstCell) > 0) {
          dataStartRow = rowIndex;
          console.log(`Found data start at row ${dataStartRow} (no header found)`);
          return;
        }
      });
    }

    // If still no data start found, scan all rows for any data
    if (dataStartRow === -1) {
      worksheet.eachRow((row, rowIndex) => {
        if (dataStartRow !== -1) return;

        const questionText = String(row.getCell(10).value || '').trim(); // Column J
        const optionA = String(row.getCell(13).value || '').trim(); // Column M

        // Check if this row has question data
        if (questionText || optionA) {
          dataStartRow = rowIndex;
          console.log(`Found data start at row ${dataStartRow} (detected by content)`);
          return;
        }
      });
    }

    // Default fallback
    if (dataStartRow === -1) {
      dataStartRow = 2;
      console.log(`Using default data start at row ${dataStartRow}`);
    }

    return dataStartRow;
  }

  /**
   * Process a batch of rows
   */
  /**
 * Process a batch of rows
 */
  /**
 * Process a batch of rows
 */
private processBatch(
  batch: any[],
  COL: any,
  errors: { row: number; message: string }[]
): ParsedQuestionRow[] {
  const results: ParsedQuestionRow[] = [];

  // Helper function to safely get string value from Excel cell
  const getCellString = (cell: any): string => {
    if (!cell) return '';
    
    // If it's already a string
    if (typeof cell === 'string') return cell.trim();
    
    // If it's a number
    if (typeof cell === 'number') return String(cell);
    
    // If it's a boolean
    if (typeof cell === 'boolean') return String(cell);
    
    // If it's an object (ExcelJS cell value)
    if (typeof cell === 'object') {
      // Check for text property
      if (cell.text !== undefined && cell.text !== null) {
        return String(cell.text).trim();
      }
      // Check for richText
      if (cell.richText && Array.isArray(cell.richText)) {
        return cell.richText.map((item: any) => item.text || '').join('').trim();
      }
      // Check for result property
      if (cell.result !== undefined && cell.result !== null) {
        return String(cell.result).trim();
      }
      // Check for hyperlink
      if (cell.hyperlink) {
        return String(cell.hyperlink).trim();
      }
      // If it has a toString method
      if (cell.toString && typeof cell.toString === 'function') {
        const str = cell.toString();
        if (str && str !== '[object Object]') {
          return str.trim();
        }
      }
    }
    
    // Fallback
    return String(cell).trim();
  };

  for (const { row, rowIndex, serialNo } of batch) {
    try {
      // Use getCellString for ALL text fields
      const exam = getCellString(row.getCell(COL.EXAM).value);
      const classValue = getCellString(row.getCell(COL.CLASS).value);
      const subject = getCellString(row.getCell(COL.SUBJECT).value);
      const topic = getCellString(row.getCell(COL.TOPIC).value);
      const subtopic = getCellString(row.getCell(COL.SUBTOPIC).value);
      const concept = getCellString(row.getCell(COL.CONCEPT).value);
      const thinkingSkillsStr = getCellString(row.getCell(COL.THINKING_SKILLS).value);
      const difficultyStr = getCellString(row.getCell(COL.DIFFICULTY).value);
      const questionText = getCellString(row.getCell(COL.QUESTION_TEXT).value);
      const questionImageUrl = getCellString(row.getCell(COL.QUESTION_IMAGE_URL).value);
      const additionalImageUrls = getCellString(row.getCell(COL.ADDITIONAL_IMAGE_URLS).value);
      
      // Options text
      const optionA_Text = getCellString(row.getCell(COL.OPTION_A_TEXT).value);
      const optionA_ImageUrl = getCellString(row.getCell(COL.OPTION_A_IMAGE_URL).value);
      const optionB_Text = getCellString(row.getCell(COL.OPTION_B_TEXT).value);
      const optionB_ImageUrl = getCellString(row.getCell(COL.OPTION_B_IMAGE_URL).value);
      const optionC_Text = getCellString(row.getCell(COL.OPTION_C_TEXT).value);
      const optionC_ImageUrl = getCellString(row.getCell(COL.OPTION_C_IMAGE_URL).value);
      const optionD_Text = getCellString(row.getCell(COL.OPTION_D_TEXT).value);
      const optionD_ImageUrl = getCellString(row.getCell(COL.OPTION_D_IMAGE_URL).value);
      
      const correctOption = getCellString(row.getCell(COL.CORRECT_OPTION).value).toUpperCase();
      const explanation = getCellString(row.getCell(COL.EXPLANATION).value);
      const status = getCellString(row.getCell(COL.STATUS).value);

      // Quick validation
      if (!questionText && !questionImageUrl) {
        errors.push({ row: rowIndex, message: 'Question_Text or Question_Image_URL required' });
        continue;
      }

      const difficulty = parseInt(difficultyStr);
      if (isNaN(difficulty) || difficulty < 1 || difficulty > 3) {
        errors.push({ row: rowIndex, message: `Difficulty must be 1-3, got: ${difficultyStr}` });
        continue;
      }

      if (status !== 'Draft' && status !== 'Published') {
        errors.push({ row: rowIndex, message: `Status must be 'Draft' or 'Published'` });
        continue;
      }

      const thinkingSkills = thinkingSkillsStr
        ? thinkingSkillsStr.split(',').map(s => s.trim()).filter(s => s.length > 0)
        : [];

      const additionalUrls = additionalImageUrls
        ? additionalImageUrls.split(',').map(s => s.trim()).filter(s => s.length > 0)
        : [];

      const options = [
        { text: optionA_Text, image: optionA_ImageUrl, label: 'A' },
        { text: optionB_Text, image: optionB_ImageUrl, label: 'B' },
        { text: optionC_Text, image: optionC_ImageUrl, label: 'C' },
        { text: optionD_Text, image: optionD_ImageUrl, label: 'D' },
      ];

      let hasError = false;
      for (const opt of options) {
        if (!opt.text && !opt.image) {
          errors.push({ row: rowIndex, message: `Option ${opt.label} needs text or image` });
          hasError = true;
          break;
        }
        if (opt.text && opt.image) {
          errors.push({ row: rowIndex, message: `Option ${opt.label} has both text and image` });
          hasError = true;
          break;
        }
      }

      if (hasError) continue;

      const validOptions = ['A', 'B', 'C', 'D'];
      if (!validOptions.includes(correctOption)) {
        errors.push({ row: rowIndex, message: `Correct_Option must be A-D, got: ${correctOption}` });
        continue;
      }

      const correctAnswerIndex = options.findIndex(opt => opt.label === correctOption);
      const choices: ChoiceRow[] = options.map((opt, index) => ({
        text: opt.text || '',
        imageUrl: opt.image || undefined,
        displayOrder: index,
        isCorrect: correctOption === opt.label,
      }));

      results.push({
        serialNo: serialNo || rowIndex,
        exam,
        class: classValue,
        subject: subject || 'General',
        topic: topic || 'General',
        subtopic,
        concept,
        thinkingSkills,
        difficulty: difficulty as 1 | 2 | 3,
        questionText,
        questionImageUrl,
        additionalImageUrls: additionalUrls,
        optionA_Text,
        optionA_ImageUrl,
        optionB_Text,
        optionB_ImageUrl,
        optionC_Text,
        optionC_ImageUrl,
        optionD_Text,
        optionD_ImageUrl,
        correctOption: correctOption as 'A' | 'B' | 'C' | 'D',
        explanation,
        status: status as 'Draft' | 'Published',
        choices,
        correctAnswerIndex,
      });
    } catch (err) {
      console.error(`Error parsing row ${rowIndex}:`, err);
      errors.push({ row: rowIndex, message: 'Failed to parse row' });
    }
  }

  return results;
}

  /**
   * Hash question for duplicate detection
   */
  async hashQuestion(question: string, options: string[]): Promise<string> {
    const combined = [
      question.toLowerCase().replace(/\s+/g, ' ').trim(),
      ...options.map(opt => opt.toLowerCase().replace(/\s+/g, ' ').trim())
    ].join('|||');

    const encoder = new TextEncoder();
    const data = encoder.encode(combined);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Batch detect duplicates
   */
  async detectDuplicatesBatch(rows: ParsedQuestionRow[]): Promise<{
    rows: ParsedQuestionRow[];
    duplicateHashes: string[];
  }> {
    const hashSet = new Set<string>();
    const duplicateHashes: string[] = [];
    const BATCH_SIZE = 100;
    const results: ParsedQuestionRow[] = [];

    for (let i = 0; i < rows.length; i += BATCH_SIZE) {
      const batch = rows.slice(i, i + BATCH_SIZE);
      const batchResults = await Promise.all(
        batch.map(async (row) => {
          const optionTexts = [
            row.optionA_Text,
            row.optionB_Text,
            row.optionC_Text,
            row.optionD_Text,
          ].filter(t => t && t.length > 0);

          const hash = await this.hashQuestion(row.questionText, optionTexts);
          if (hashSet.has(hash)) {
            duplicateHashes.push(hash);
          }
          hashSet.add(hash);
          return { ...row, questionHash: hash };
        })
      );
      results.push(...batchResults);
    }

    return { rows: results, duplicateHashes };
  }

  /**
   * Upload images in parallel with concurrency limit
   */
  async uploadImagesBatch(
    files: { file: File; questionIndex: number }[],
    concurrency = 5
  ): Promise<{ key: string; index: number }[]> {
    const results: { key: string; index: number }[] = [];
    const queue = [...files];

    const processNext = async (): Promise<void> => {
      if (queue.length === 0) return;
      const item = queue.shift()!;

      try {
        const key = await this.uploadImage(item.file, item.questionIndex);
        results.push({ key, index: item.questionIndex });
      } catch (err) {
        console.error(`Failed to upload image ${item.questionIndex}:`, err);
        throw err;
      }

      await processNext();
    };

    const workers = Array(Math.min(concurrency, files.length))
      .fill(null)
      .map(() => processNext());

    await Promise.all(workers);
    return results;
  }

  /**
   * Upload image to S3
   */
  async uploadImage(file: File, questionIndex: number): Promise<string> {
    const presignedRes = await apiClient.post<ApiResponse<{ presignedUrl: string; key: string }>>(
      '/admin/questions/presign-image',
      {
        fileName: file.name,
        contentType: file.type,
        questionIndex,
      }
    );

    const { presignedUrl, key } = presignedRes.data.data;

    await fetch(presignedUrl, {
      method: 'PUT',
      body: file,
      headers: { 'Content-Type': file.type },
    });

    return key;
  }

  /**
   * Submit questions in batches to avoid timeout
   */
  async submitBulkUploadBatched(
    rows: ParsedQuestionRow[],
    format: UploadFormat,
    duplicateHashes: string[],
    batchSize = 500,
    onBatchComplete?: (processed: number, total: number) => void
  ): Promise<BulkUploadResponse> {
    const allResults: BulkUploadResponse = {
      success: true,
      successCount: 0,
      failureCount: 0,
      totalProcessed: 0,
      jobId: '',
      errors: [],
      message: '',
      status: 'Completed',
    };

    for (let i = 0; i < rows.length; i += batchSize) {
      const batch = rows.slice(i, i + batchSize);

      const payload = {
        format,
        duplicateHashes,
        questions: batch.map((r) => ({
          exam: r.exam,
          class: r.class,
          subject: r.subject,
          topic: r.topic,
          subtopic: r.subtopic,
          concept: r.concept,
          thinkingSkills: r.thinkingSkills,
          difficulty: r.difficulty,
          questionText: r.questionText,
          questionImageUrl: r.questionImageUrl,
          additionalImageUrls: r.additionalImageUrls,
          questionHash: r.questionHash,
          explanation: r.explanation,
          status: r.status,
          choices: r.choices?.map((c, i) => ({
            choiceText: c.text || '',
            choiceImageUrl: c.imageUrl || '',
            displayOrder: i,
            isCorrect: i === r.correctAnswerIndex,
          })) || [],
          correctAnswerIndex: r.correctAnswerIndex,
        })),
      };

      try {
        const res = await apiClient.post<ApiResponse<BulkUploadResponse>>(
          '/admin/questions/bulk-upload-batch',
          payload
        );

        const result = res.data.data;
        allResults.successCount += result.successCount || 0;
        allResults.failureCount += result.failureCount || 0;
        allResults.totalProcessed += result.totalProcessed || batch.length;
        if (result.errors) {
          allResults.errors.push(...result.errors);
        }

        if (onBatchComplete) {
          onBatchComplete(i + batch.length, rows.length);
        }
      } catch (err) {
        console.error(`Batch ${i / batchSize + 1} failed:`, err);
        allResults.failureCount += batch.length;
        allResults.errors.push({
          batch: i / batchSize + 1,
          errorMessage: 'Batch upload failed',
          rows: batch.map(r => r.serialNo),
        });
      }
    }

    allResults.status = allResults.failureCount === 0 ? 'Completed' : 'Partial';
    allResults.success = allResults.failureCount === 0;
    return allResults;
  }

  /**
   * Cancel ongoing operations
   */
  cancel() {
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
  }
}

export const bulkUploadService = new BulkUploadService();