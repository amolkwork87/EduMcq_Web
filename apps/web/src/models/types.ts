// ============ AUTH MODELS ============
export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: 'Admin' | 'User';
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: UserDto;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
}

// ============ USER MODELS ============
export interface UserDto {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'Admin' | 'User';
  isEmailVerified: boolean;
  createdAt: string;
  subscriptionStatus: 'Active' | 'Inactive' | 'Trial';
  questionsUsedThisMonth: number;
  totalQuestionsAllowed: number;
}

export interface UserProfileResponse {
  success: boolean;
  data: UserDto;
  message: string;
}

export interface UpdateProfileRequest {
  firstName: string;
  lastName: string;
  profileImageUrl?: string;
}

// ============ BULK UPLOAD MODELS ============
export interface BulkUploadRequest {
  fileName: string;
  totalQuestions: number;
  questionFormat: 'TEXT_TEXT' | 'IMAGE_TEXT' | 'TEXT_IMAGE';
  base64Content: string;
  duplicateHashes?: string[];
}

export interface QuestionRow {
  id?: string;
  subject?: string;
  chapter?: string;
  difficulty?: string;
  question: string;
  questionHash?: string;
  imageUrl?: string;
  choices: ChoiceRow[];
  correctAnswerIndex: number;
  explanation?: string;
  imageFile?: File;
}

export interface ChoiceRow {
  id?: string;
  text: string;
  imageUrl?: string;
  imageFile?: File;
}

export interface BulkUploadResponse {
  success: boolean;
  jobId: string;
  totalProcessed: number;
  successCount: number;
  failureCount: number;
  errors: BulkUploadError[];
  message: string;
  status: string;
}

export interface BulkUploadError {
  // rowNumber: number;
  // questionText: string;
  errorMessage: string;
  batch: number;
  rows: number[];

}

export interface UploadJobStatus {
  jobId: string;
  status: 'Pending' | 'Processing' | 'Completed' | 'Failed';
  totalQuestions: number;
  processedQuestions: number;
  successCount: number;
  failureCount: number;
  startedAt: string;
  completedAt?: string;
  errorFileUrl?: string;
}

// ============ QUIZ/QUESTION MODELS ============
export interface QuestionDto {
  id: string;
  subject: string;
  chapter: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  questionText: string;
  questionImageUrl?: string;
  choices: ChoiceDto[];
  correctAnswerIndex: number;
  explanation?: string;
  createdAt: string;
  uploadedBy: string;
}

export interface ChoiceDto {
  id: string;
  choiceText: string;
  choiceImageUrl?: string;
  displayOrder: number;
}

export interface QuizSession {
  id: string;
  userId: string;
  subject: string;
  totalQuestions: number;
  questionsAnswered: number;
  score: number;
  status: 'Active' | 'Completed' | 'Abandoned';
  startedAt: string;
  completedAt?: string;
}

export interface UserAnswer {
  questionId: string;
  selectedChoiceIndex: number;
  isCorrect: boolean;
  timeSpentSeconds: number;
}

// ============ SUBSCRIPTION MODELS ============
export interface SubscriptionPlan {
  id: string;
  name: string;
  monthlyPrice: number;
  questionsPerMonth: number;
  features: string[];
  isActive: boolean;
}

export interface UserSubscription {
  id: string;
  userId: string;
  planId: string;
  status: 'Active' | 'Expired' | 'Cancelled';
  startDate: string;
  endDate: string;
  questionsUsedThisMonth: number;
  renewalDate?: string;
}

// ============ API RESPONSE WRAPPER ============
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
  errors?: string[];
  statusCode: number;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  message: string;
}

// Add this interface after the existing imports
export interface ParsedQuestionRow {
  serialNo: number;
  exam: string;
  class: string;
  subject: string;
  topic: string;
  subtopic: string;
  concept: string;
  thinkingSkills: string[];
  difficulty: 1 | 2 | 3;
  questionText: string;
  questionImageUrl: string;
  additionalImageUrls: string[];
  optionA_Text: string;
  optionA_ImageUrl: string;
  optionB_Text: string;
  optionB_ImageUrl: string;
  optionC_Text: string;
  optionC_ImageUrl: string;
  optionD_Text: string;
  optionD_ImageUrl: string;
  correctOption: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  status: 'Draft' | 'Published';
  choices?: ChoiceRow[];
  correctAnswerIndex?: number;
  questionHash?: string;
}
