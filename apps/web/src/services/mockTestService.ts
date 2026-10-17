// services/mockTestApi.ts
import axios from 'axios';
import type { Exam, Standard, Subject } from '../models/types';
import { apiClient } from './apiClient';

const api = axios.create({ baseURL: 'http://localhost:9000/api/admin/mock-tests' });

export interface TestTemplate {
  id: string;
  name: string;
  description: string;
  examId?: string | null;
  standardId?: string | null;
  subjectId?: string | null;
  examName?: string | null;
  standardName?: string | null;
  subjectName?: string | null;
  totalQuestions: number;
  timeLimit: number;
  passingScore: number;
  difficultyEasyPct: number;
  difficultyMediumPct: number;
  difficultyHardPct: number;
  isActive: boolean;
  createdAt: string;
  lastUsed?: string | null;
  usageCount: number;
  averageScore: number;
  questionIds: string[];
}

export interface QuestionListItem {
  id: string;
  text: string;
  imageUrl?: string | null;
  difficulty?: string | null;
  status?: string | null;
  topicName?: string | null;
  conceptName?: string | null;
  usageCount: number;
  usedInTests: string[];
}

export interface Lookup {
  id: string;
  name: string;
}

const asList = <T>(
  payload: T[] | { data?: T[]; items?: T[]; results?: T[] }
): T[] => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.data)) return payload.data;
  if (Array.isArray(payload.items)) return payload.items;
  if (Array.isArray(payload.results)) return payload.results;
  throw new Error('Expected an array response from the mock test API');
};

export const mockTestApi = {
  // ── Templates ──────────────────────────────────────────────
  getAll: () =>
    api
      .get<TestTemplate[] | { data?: TestTemplate[]; items?: TestTemplate[]; results?: TestTemplate[] }>('')
      .then((r) => asList(r.data)),

  getById: (id: string) =>
    api.get<TestTemplate>(`/${id}`).then((r) => r.data),

  create: (body: Partial<TestTemplate>) =>
    api.post('', body).then((r) => r.data),

  update: (id: string, body: Partial<TestTemplate>) =>
    api.put(`/${id}`, body),

  remove: (id: string) => api.delete(`/${id}`),

  toggle: (id: string) => api.patch(`/${id}/toggle-active`),

  // ── Lookups (real API) ─────────────────────────────────────
  async getExams(): Promise<Lookup[]> {
    const res = await apiClient.get<Exam[]>('/test/exams');
  return res.data.map(e => ({ id: String(e.id), name: e.name }));
  },

  async getStandards(examId?: string): Promise<Lookup[]> {
    const url = examId
      ? `/test/standards?exam_id=${encodeURIComponent(examId)}`
      : '/test/standards';
    const res = await apiClient.get<Standard[]>(url);
    return res.data.map(e => ({ id: String(e.id), name: e.name }));
  },

  async getSubjects(examId?: string): Promise<Lookup[]> {
    const url = examId
      ? `/test/subjects?exam_id=${encodeURIComponent(examId)}`
      : '/test/subjects';
    const res = await apiClient.get<Subject[]>(url);
    return res.data.map(e => ({ id: String(e.id), name: e.name }));
  },

  async getTopics(subjectId: string): Promise<Lookup[]> {
  const res = await apiClient.get<Lookup[]>('/test/topics', {
    params: { subject_id: subjectId },
  });
  return res.data.map(e => ({ id: String(e.id), name: e.name }));
  },

  // topics: (subjectId?: string) =>
  //   api
  //     .get<Lookup[]>('/lookups/topics', { params: { subjectId } })
  //     .then((r) => r.data),

  // ── Questions ──────────────────────────────────────────────
  filterQuestions: (body: {
    examId?: string | null;
    standardId?: string | null;
    subjectId?: string | null;
    topicId?: string | null;
    difficulty?: string | null;
    search?: string | null;
    notUsedOnly?: boolean;
  }) =>
    api.post<QuestionListItem[]>('/questions/filter', body).then((r) => r.data),
};