// ============ AUTH MODELS ============


export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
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
  id?: string;
  userId?: string;
  email?: string;
  phone?: string;
  username?: string;
  name: string;
  firstName?: string;
  lastName?: string;
  role: 'admin' | 'user' | 'student' | 'educator';
  avatarUrl?: string;
  isPhoneVerified: boolean;
  isEmailVerified: boolean;
  classStandard?: string;
  schoolName?: string;
  targetExamId?: string;
  preferredLanguage?: string;
  lastLoginAt?: string;
  loginCount?: number;
  createdAt: string;
  updatedAt: string;
  subscriptionStatus: 'active';
  questionsUsedThisMonth: 200;
  totalQuestionsAllowed:500;
}

export interface LoginRequest {
  email?: string;
  password?: string;
  phone?: string;
  username?: string;
}

export interface SocialLoginRequest {
  provider: 'google' | 'facebook' | 'apple';
  idToken: string;
  accessToken?: string;
}

export interface OTPRequest {
  phone?: string;
  email?: string;
  purpose?: 'login' | 'signup' | 'verification' | 'password_reset';
}

export interface OTPVerifyRequest {
  phone?: string;
  email?: string;
  otp: string;
  purpose?: string;
}

export interface SignupRequest {
  email?: string;
  phone?: string;
  password?: string;
  firstName: string;
  lastName: string;
  role?: string;
  username?: string;
  classStandard?: string;
  schoolName?: string;
  targetExamId?: string;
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
 user: UserDto;
  accessToken: string;
  refreshToken?: string;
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
  failedQuestions?: Array<{
    row: number;
    questionText?: string;
    error?: string;
    field?: string;
  }>;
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


// ── Standards ──

export interface Standard {
  id: string;
  examId: string;
  name: string;
  slug: string;
  displayOrder: number;
  isActive: boolean;
  createdAt: string;
}

// ── Subjects ──
export interface Subject {
  id: string;
  examId: string;
  name: string;
  slug: string;
  displayOrder: number;
  isActive: boolean;
  createdAt: string;
}

// ── Exams ──
export interface Exam {
  id: string;
  name: string;
  slug: string;
  description?: string;
  logoUrl?: string;
  isActive: boolean;
  displayOrder: number;
  createdAt: string;
}

// ── Topics ──
export interface Topic {
  id: string;
  subjectId: string;
  parentId?: string;
  name: string;
  slug: string;
  depthLevel: number;
  displayOrder: number;
  isActive: boolean;
  createdAt: string;
  children?: Topic[];
}

// ── Concepts ──
export interface Concept {
  id: string;
  topicId: string;
  name: string;
  slug?: string;
  description?: string;
  displayOrder: number;
  isActive: boolean;
  createdAt: string;
}


// ── Thinking Skills ──
export interface ThinkingSkill {
  id: string;
  name: string;
  slug: string;
  description?: string;
  category: string;
  displayOrder: number;
  isActive: boolean;
  createdAt: string;
}


// ── Hierarchy ──
export interface HierarchyData {
  exam: Exam;
  standards: Standard[];
  subjects: { subject: Subject; topics: Topic[] }[];
}

export interface TestConfig {
  examId: string;
  standardId: string;
  subjectId: string;
  timerMode: 'per-question' | 'total';
}

export interface Answer {
  questionId: string;
  selectedOption?: number; // null = unanswered
}

export interface TestSubmission {
  userId: string;
  subjectId: string;
  standardId: string;
  startedAt: string;
  timeTakenSeconds: number;
  answers: Answer[];
}

export interface QuestionResult {
  questionId: string;
  questionText: string;
  topic?: string;
  concept?: string;
  difficulty: number;
  options: (string | undefined)[];
  correctOption: number;
  selectedOption?: number;
  explanation?: string;
  isCorrect: boolean;
  isAnswered: boolean;
}

export interface TestResult {
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  scorePercentage: number;
  timeTakenSeconds: number;
  questionResults: QuestionResult[];
}

export interface ResultData {
  questions: QuestionRow[];
  answers: Record<number, number>;
  result: TestResult;
  elapsed: number;
}

