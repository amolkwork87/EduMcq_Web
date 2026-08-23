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
// const BATCH_SIZE = 500; // Process 500 rows at a time
// const DISPLAY_BATCH_SIZE = 100; // Show only first 100 rows in preview

class BulkUploadService {
  private abortController: AbortController | null = null;

  /**
   * Download the Excel template for a given format
   */
  async downloadTemplate(format: UploadFormat): Promise<void> {
    const res = await apiClient.get<Blob>(`/admin/upload/template?format=${format}`, {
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
  async parseExcelInChunks(
    file: File,
    //format: UploadFormat,
    onProgress?: (processed: number, total: number) => void
  ): Promise<ParseResult> {
    const buffer = await file.arrayBuffer();
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer);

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

      if (rowIndex <= dataStartRow + 5) {
        console.log(`Row ${rowIndex}: serialNo="${serialNo}", questionText="${questionText?.substring(0, 30)}..."`);
      }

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

  private findDataStartRow(worksheet: ExcelJS.Worksheet): number {
    let dataStartRow = -1;
    let headerRowIndex = -1;

    worksheet.eachRow((row, rowIndex) => {
      if (headerRowIndex !== -1) return;

      const firstCell = String(row.getCell(1).value || '').trim();
      const secondCell = String(row.getCell(2).value || '').trim();

      if (firstCell === 'S.No.' || firstCell === 'S.No' || firstCell.includes('S.No') || 
          secondCell === 'Exam' || secondCell === 'Exam') {
        headerRowIndex = rowIndex;
        dataStartRow = rowIndex + 1;
        console.log(`Found header at row ${headerRowIndex}, data starts at ${dataStartRow}`);
        return;
      }
    });

    if (dataStartRow === -1) {
      worksheet.eachRow((row, rowIndex) => {
        if (dataStartRow !== -1) return;
        const firstCell = String(row.getCell(1).value || '').trim();
        if (firstCell && !isNaN(Number(firstCell)) && Number(firstCell) > 0) {
          dataStartRow = rowIndex;
          console.log(`Found data start at row ${dataStartRow} (no header found)`);
          return;
        }
      });
    }

    if (dataStartRow === -1) {
      worksheet.eachRow((row, rowIndex) => {
        if (dataStartRow !== -1) return;
        const questionText = String(row.getCell(10).value || '').trim();
        const optionA = String(row.getCell(13).value || '').trim();
        if (questionText || optionA) {
          dataStartRow = rowIndex;
          console.log(`Found data start at row ${dataStartRow} (detected by content)`);
          return;
        }
      });
    }

    if (dataStartRow === -1) {
      dataStartRow = 2;
      console.log(`Using default data start at row ${dataStartRow}`);
    }

    return dataStartRow;
  }

  private processBatch(
    batch: any[],
    COL: any,
    errors: { row: number; message: string }[]
  ): ParsedQuestionRow[] {
    const results: ParsedQuestionRow[] = [];

    for (const { row, rowIndex, serialNo } of batch) {
      try {
        const exam = String(row.getCell(COL.EXAM).value || '').trim();
        const classValue = String(row.getCell(COL.CLASS).value || '').trim();
        const subject = String(row.getCell(COL.SUBJECT).value || '').trim();
        const topic = String(row.getCell(COL.TOPIC).value || '').trim();
        const subtopic = String(row.getCell(COL.SUBTOPIC).value || '').trim();
        const concept = String(row.getCell(COL.CONCEPT).value || '').trim();
        const thinkingSkillsStr = String(row.getCell(COL.THINKING_SKILLS).value || '').trim();
        const difficultyStr = String(row.getCell(COL.DIFFICULTY).value || '').trim();
        const questionText = String(row.getCell(COL.QUESTION_TEXT).value || '').trim();
        const questionImageUrl = String(row.getCell(COL.QUESTION_IMAGE_URL).value || '').trim();
        const additionalImageUrls = String(row.getCell(COL.ADDITIONAL_IMAGE_URLS).value || '').trim();
        const optionA_Text = String(row.getCell(COL.OPTION_A_TEXT).value || '').trim();
        const optionA_ImageUrl = String(row.getCell(COL.OPTION_A_IMAGE_URL).value || '').trim();
        const optionB_Text = String(row.getCell(COL.OPTION_B_TEXT).value || '').trim();
        const optionB_ImageUrl = String(row.getCell(COL.OPTION_B_IMAGE_URL).value || '').trim();
        const optionC_Text = String(row.getCell(COL.OPTION_C_TEXT).value || '').trim();
        const optionC_ImageUrl = String(row.getCell(COL.OPTION_C_IMAGE_URL).value || '').trim();
        const optionD_Text = String(row.getCell(COL.OPTION_D_TEXT).value || '').trim();
        const optionD_ImageUrl = String(row.getCell(COL.OPTION_D_IMAGE_URL).value || '').trim();
        const correctOption = String(row.getCell(COL.CORRECT_OPTION).value || '').trim().toUpperCase();
        const explanation = String(row.getCell(COL.EXPLANATION).value || '').trim();
        const status = String(row.getCell(COL.STATUS).value || '').trim();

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
   * Hash question for duplicate detection (normalized)
   */
  async hashQuestion(question: string, options: string[]): Promise<string> {
    const normalize = (s: string) =>
      s.toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

    const normalizedQ = normalize(question);
    const normalizedOpts = options
      .map(normalize)
      .filter(o => o.length > 0)
      .sort();

    const combined = [normalizedQ, ...normalizedOpts].join('|||');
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
   * Upload image to S3 via presigned URL
   */
  async uploadImage(file: File, questionIndex: number): Promise<string> {
    const presignedRes = await apiClient.post<ApiResponse<{ presignedUrl: string; key: string }>>(
      '/admin/upload/presign-image',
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
   * NEW: Uses the batch upload endpoint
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

    const totalBatches = Math.ceil(rows.length / batchSize);
    const allNewHashes: string[] = [...duplicateHashes];

    for (let i = 0; i < rows.length; i += batchSize) {
      const batch = rows.slice(i, i + batchSize);
      const batchNumber = Math.floor(i / batchSize) + 1;

      // Transform to backend format
      const batchPayload = {
        batchNumber,
        totalBatches,
        format,
        duplicateHashes: allNewHashes,
        rows: batch.map((r) => ({
          sNo: r.serialNo,
          exam: r.exam,
          class: r.class,
          subject: r.subject,
          topic: r.topic,
          subtopic: r.subtopic,
          concept: r.concept,
          thinkingSkills: r.thinkingSkills.join(','),
          difficulty: r.difficulty,
          questionText: r.questionText,
          questionImageUrl: r.questionImageUrl,
          additionalImageUrls: r.additionalImageUrls?.join(','),
          optionAText: r.optionA_Text,
          optionAImageUrl: r.optionA_ImageUrl,
          optionBText: r.optionB_Text,
          optionBImageUrl: r.optionB_ImageUrl,
          optionCText: r.optionC_Text,
          optionCImageUrl: r.optionC_ImageUrl,
          optionDText: r.optionD_Text,
          optionDImageUrl: r.optionD_ImageUrl,
          correctOption: r.correctOption,
          explanation: r.explanation,
          status: r.status,
        })),
      };

      try {
        const res = await apiClient.post<ApiResponse<any>>(
          '/admin/upload/bulk-upload-batch',
          batchPayload
        );

        const result = res.data.data;
        debugger;
        allResults.successCount += result.successCount || 0;
        allResults.failureCount += result.failureCount || 0;
        allResults.totalProcessed += result.totalProcessed || batch.length;

        // Collect new hashes from server to avoid cross-batch duplicates
        if (result.newHashes) {
          allNewHashes.push(...result.newHashes);
        }

        if (result.errors) {
          allResults.errors.push(...result.errors);
        }

        if (onBatchComplete) {
          onBatchComplete(Math.min(i + batch.length, rows.length), rows.length);
        }
      } catch (err) {
        console.error(`Batch ${batchNumber} failed:`, err);
        allResults.failureCount += batch.length;
        allResults.errors.push({
          batch: batchNumber,
          errorMessage: 'Batch upload failed',
          rows: batch.map(r => r.serialNo),
        });
      }
    }

    allResults.status = allResults.failureCount === 0 ? 'Completed' : 'Partial';
    allResults.success = allResults.failureCount === 0;
    allResults.message = `Processed ${allResults.totalProcessed}: ${allResults.successCount} success, ${allResults.failureCount} failed`;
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