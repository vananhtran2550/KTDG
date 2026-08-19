export type Gender = 'Nam' | 'Nữ' | 'Khác';

export interface StudentInfo {
  fullName: string;
  className: string;
  grade: 6 | 7 | 8 | 9;
  gender: Gender;
  schoolName?: string;
  studentCode?: string;
  avatar?: string; // e.g. "🐱", "🚀", "🦊", "🦉", "👦", "👧", "⭐", "🐬"
}

export type QuestionType = 'multiple_choice' | 'true_false' | 'drag_drop' | 'fill_blank';

export interface QuestionBase {
  id: string;
  type: QuestionType;
  gameTitle: string; // e.g. "Trò 1: Trắc nghiệm khách quan", "Trò 2: Đúng / Sai", etc.
  questionText: string;
  points: number;
  explanation?: string;
  imageUrl?: string;
  subject?: string;
}

// Trò 1: Trắc nghiệm nhiều lựa chọn
export interface MultipleChoiceQuestion extends QuestionBase {
  type: 'multiple_choice';
  options: {
    id: string;
    text: string;
  }[];
  correctAnswerId: string;
}

// Trò 2: Trắc nghiệm Đúng / Sai (Định dạng đề thi mới GDPT 2018: mỗi câu có 4 ý a, b, c, d)
export interface TrueFalseStatement {
  id: string;
  statement: string;
  isCorrect: boolean; // true = Đúng, false = Sai
}

export interface TrueFalseQuestion extends QuestionBase {
  type: 'true_false';
  statements: TrueFalseStatement[];
  // Điểm tính theo quy chuẩn GDPT 2018 (hoặc tỉ lệ):
  // Đúng 1 ý: 0.1đ hoặc 25% | Đúng 2 ý: 0.25đ hoặc 50% | Đúng 3 ý: 0.5đ hoặc 75% | Đúng 4 ý: 1.0đ hoặc 100%
}

// Trò 3: Kéo thả nội dung (Ghép cặp hoặc phân nhóm)
export interface DragDropPair {
  id: string;
  left: string;
  right: string;
  leftImage?: string;
}

export interface DragDropCategory {
  id: string;
  title: string;
  color?: string;
}

export interface DragDropItem {
  id: string;
  content: string;
  correctCategoryId: string;
}

export interface DragDropQuestion extends QuestionBase {
  type: 'drag_drop';
  subtype: 'matching' | 'categorizing'; // Ghép cặp (nối cột) hoặc Phân loại vào nhóm
  pairs?: DragDropPair[]; // for subtype 'matching'
  categories?: DragDropCategory[]; // for subtype 'categorizing'
  items?: DragDropItem[]; // for subtype 'categorizing'
}

// Trò 4: Điền khuyết (Fill in the blanks)
export interface BlankItem {
  id: string;
  blankIndex: number; // 1, 2, 3...
  acceptableAnswers: string[]; // các đáp án được chấp nhận (không phân biệt hoa/thường)
  hint?: string;
}

export interface FillBlankQuestion extends QuestionBase {
  type: 'fill_blank';
  templateText: string; // Text containing placeholders like "[1]", "[2]"
  blanks: BlankItem[];
  wordBank?: string[]; // Ngân hàng từ gợi ý để học sinh bấm chọn nhanh
}

export type Question = MultipleChoiceQuestion | TrueFalseQuestion | DragDropQuestion | FillBlankQuestion;

export type Subject = 
  | 'Khoa học Tự nhiên' 
  | 'Toán học' 
  | 'Ngữ văn' 
  | 'Lịch sử & Địa lí' 
  | 'Tiếng Anh' 
  | 'Tin học' 
  | 'GDCD';

export interface Exam {
  id: string;
  title: string;
  subject: Subject;
  grade: 6 | 7 | 8 | 9;
  durationMinutes: number;
  description: string;
  totalScore: number; // Thường là 10.0
  passingScore: number; // Thường là 5.0
  questions: Question[];
  createdAt: string;
  authorName?: string;
  isPublished: boolean;
  code?: string; // Mã phòng thi / mã đề
}

// User Answers Structure
export type UserAnswerData = 
  | string // Multiple Choice: chosen option id
  | Record<string, boolean | null> // True/False: statementId -> true/false
  | Record<string, string> // DragDrop matching: leftId -> rightId OR item.id -> categoryId
  | Record<string, string>; // FillBlank: blankId -> user string text

export interface QuestionScoreResult {
  questionId: string;
  questionType: QuestionType;
  score: number;
  maxScore: number;
  isFullyCorrect: boolean;
  userAnswer: any;
  correctAnswer: any;
  explanation?: string;
}

export interface GameFormatScore {
  type: QuestionType;
  name: string;
  score: number;
  maxScore: number;
  percentage: number;
  correctCount: number;
  totalCount: number;
}

export interface ExamSubmission {
  id: string;
  examId: string;
  examTitle: string;
  subject: Subject;
  grade: 6 | 7 | 8 | 9;
  student: StudentInfo;
  startTime: string;
  submitTime: string;
  durationSeconds: number;
  answers: Record<string, any>;
  scoreResults: QuestionScoreResult[];
  totalScore: number;
  maxTotalScore: number;
  scorePercentage: number;
  gameFormatScores: Record<QuestionType, GameFormatScore>;
  rank: 'Xuất sắc' | 'Giỏi' | 'Khá' | 'Trung bình' | 'Cần cố gắng';
  teacherFeedback?: string;
  feedbackGivenAt?: string;
}

export type ActiveTab = 'student-home' | 'exam-room' | 'student-result' | 'teacher-dashboard' | 'exam-manager';
