export type TrackId = 'programming' | 'websites';
export type CourseLevel = 'Beginner' | 'Intermediate';
export type CourseStatus = 'published' | 'draft';
export type AppView = 'home' | 'courses' | 'lesson' | 'playground' | 'certificates' | 'studio';

export interface SchoolProfile {
  schoolName: string;
  instructorName: string;
  instructorRole: string;
  instructorBio: string;
  heroHeadline: string;
  heroSubheadline: string;
  schoolNotice: string;
  contactEmail: string;
}

export interface ChapterSlide {
  id: string;
  title: string;
  timestampSec: number;
  caption: string;
  codeSnippet: string;
}

export interface GuideSection {
  id: string;
  heading: string;
  body: string;
  code?: string;
  codeLabel?: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface PlaygroundPayload {
  html: string;
  css: string;
  js: string;
}

export interface Lesson {
  id: string;
  title: string;
  summary: string;
  durationMinutes: number;
  videoUrl?: string;
  chapters: ChapterSlide[];
  sections: GuideSection[];
  keyTakeaways: string[];
  starterCode: PlaygroundPayload;
  quiz: QuizQuestion[];
}

export interface Course {
  id: string;
  title: string;
  track: TrackId;
  level: CourseLevel;
  summary: string;
  coverImage: string;
  status: CourseStatus;
  orderIndex?: number;
  lessons: Lesson[];
}

export interface Subscriber {
  id: string;
  uid?: string;
  name: string;
  email: string;
  trackPreference: 'Both Tracks' | 'How to Program' | 'Website Building';
  plan: 'Open Access' | 'Weekly Digest' | 'Cohort Waitlist';
  subscribedAt: string;
}

export interface Reply {
  id: string;
  authorUid?: string;
  authorName: string;
  authorRole: 'student' | 'instructor';
  body: string;
  createdAt: string;
}

export interface QuestionThread {
  id: string;
  courseId: string;
  lessonId: string;
  authorUid?: string;
  authorName: string;
  title: string;
  body: string;
  createdAt: string;
  upvotes: number;
  upvotedByMe?: boolean;
  resolved: boolean;
  replies: Reply[];
}

export interface QuizAttempt {
  bestScore: number;
  total: number;
  passed: boolean;
  selectedAnswers: Record<string, number>;
  updatedAt: string;
}

export interface CertificateRecord {
  courseId: string;
  recipientName: string;
  credentialId: string;
  issuedAt: string;
}

export interface LearnerProgress {
  learnerName: string;
  completedLessonIds: string[];
  quizAttempts: Record<string, QuizAttempt>;
  certificates: Record<string, CertificateRecord>;
}

export interface AcademyState {
  version: number;
  profile: SchoolProfile;
  courses: Course[];
  subscribers: Subscriber[];
  qnaThreads: QuestionThread[];
  progress: LearnerProgress;
}

export interface ToastMessage {
  id: string;
  title: string;
  detail?: string;
  tone: 'success' | 'info' | 'error';
}
