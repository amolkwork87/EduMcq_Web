import type { Standard, Subject,Exam,Topic, ThinkingSkill, Concept,HierarchyData } from '../models/types';
import { apiClient } from './apiClient';



export const examService = {
  getAll: (activeOnly = true) => apiClient.get<Exam[]>(`/admin/exams?activeOnly=${activeOnly}`),
  getById: (id: string) => apiClient.get<Exam>(`/admin/exams/${id}`),
  create: (data: Partial<Exam>) => apiClient.post<Exam>('/admin/exams', data),
  update: (id: string, data: Partial<Exam>) => apiClient.put<Exam>(`/admin/exams/${id}`, data),
  delete: (id: string) => apiClient.delete(`/admin/exam/exams/${id}`),
};


export const standardService = {
  getByExam: (examId: string, activeOnly = true) => 
    apiClient.get<Standard[]>(`/admin/exams/${examId}/standards?activeOnly=${activeOnly}`),
  create: (examId: string, data: Partial<Standard>) => 
    apiClient.post<Standard>(`/admin/exams/${examId}/standards`, data),
  update: (id: string, data: Partial<Standard>) => apiClient.put<Standard>(`/admin/standards/${id}`, data),
  delete: (id: string) => apiClient.delete(`/admin/standards/${id}`),
};



export const subjectService = {
  getByExam: (examId: string, activeOnly = true) => 
    apiClient.get<Subject[]>(`/admin/exams/${examId}/subjects?activeOnly=${activeOnly}`),
  create: (examId: string, data: Partial<Subject>) => 
    apiClient.post<Subject>(`/admin/exams/${examId}/subjects`, data),
  update: (id: string, data: Partial<Subject>) => apiClient.put<Subject>(`/admin/subjects/${id}`, data),
  delete: (id: string) => apiClient.delete(`/admin/subjects/${id}`),
};



export const topicService = {
  getBySubject: (subjectId: string, activeOnly = true) => 
    apiClient.get<Topic[]>(`/admin/subjects/${subjectId}/topics?activeOnly=${activeOnly}`),
  getTree: (subjectId: string) => 
    apiClient.get<Topic[]>(`/admin/topics/tree/${subjectId}`),
  create: (subjectId: string, data: Partial<Topic>) => 
    apiClient.post<Topic>(`/admin/subjects/${subjectId}/topics`, data),
  update: (id: string, data: Partial<Topic>) => apiClient.put<Topic>(`/admin/topics/${id}`, data),
  delete: (id: string) => apiClient.delete(`/admin/topics/${id}`),
};


export const thinkingSkillService = {
  getAll: (activeOnly = true) => apiClient.get<ThinkingSkill[]>(`/admin/thinkingSkill/thinking-skills?activeOnly=${activeOnly}`),
  create: (data: Partial<ThinkingSkill>) => apiClient.post<ThinkingSkill>('/admin/thinkingSkill/thinking-skills', data),
  update: (id: string, data: Partial<ThinkingSkill>) => apiClient.put<ThinkingSkill>(`/admin/thinkingSkill/thinking-skills/${id}`, data),
  delete: (id: string) => apiClient.delete(`/admin/thinkingSkill/thinking-skills/${id}`),
};



export const conceptService = {
  getByTopic: (topicId: string, activeOnly = true) => 
    apiClient.get<Concept[]>(`/admin/topics/${topicId}/concepts?activeOnly=${activeOnly}`),
  create: (topicId: string, data: Partial<Concept>) => 
    apiClient.post<Concept>(`/admin/topics/${topicId}/concepts`, data),
  update: (id: string, data: Partial<Concept>) => apiClient.put<Concept>(`/admin/concepts/${id}`, data),
  delete: (id: string) => apiClient.delete(`/admin/concepts/${id}`),
};


export const hierarchyService = {
  getByExam: (examId: string) => apiClient.get<HierarchyData>(`/admin/masterdata/hierarchy/${examId}`),
};