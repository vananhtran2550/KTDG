import { Exam, ExamSubmission, Question, QuestionScoreResult, StudentInfo, QuestionType, GameFormatScore } from '../types';
import { SAMPLE_EXAMS } from '../data/sampleExams';

const STORAGE_KEYS = {
  STUDENT_INFO: 'edutest_student_info',
  CUSTOM_EXAMS: 'edutest_custom_exams',
  SUBMISSIONS: 'edutest_submissions_v2',
  MUTE_SOUND: 'edutest_mute_sound',
};

export const getStoredStudentInfo = (): StudentInfo | null => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.STUDENT_INFO);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
};

export const saveStudentInfo = (info: StudentInfo): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.STUDENT_INFO, JSON.stringify(info));
  } catch (err) {
    console.error('Error saving student info', err);
  }
};

export const getStoredMuteSound = (): boolean => {
  try {
    return localStorage.getItem(STORAGE_KEYS.MUTE_SOUND) === 'true';
  } catch {
    return false;
  }
};

export const saveMuteSound = (muted: boolean): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.MUTE_SOUND, muted ? 'true' : 'false');
  } catch {
    // ignore
  }
};

export const getAllExams = (): Exam[] => {
  try {
    const custom = localStorage.getItem(STORAGE_KEYS.CUSTOM_EXAMS);
    const customExams: Exam[] = custom ? JSON.parse(custom) : [];
    return [...SAMPLE_EXAMS, ...customExams];
  } catch {
    return SAMPLE_EXAMS;
  }
};

export const saveCustomExam = (exam: Exam): void => {
  try {
    const custom = localStorage.getItem(STORAGE_KEYS.CUSTOM_EXAMS);
    let customExams: Exam[] = custom ? JSON.parse(custom) : [];
    const index = customExams.findIndex(e => e.id === exam.id);
    if (index >= 0) {
      customExams[index] = exam;
    } else {
      customExams.unshift(exam);
    }
    localStorage.setItem(STORAGE_KEYS.CUSTOM_EXAMS, JSON.stringify(customExams));
  } catch (err) {
    console.error('Error saving custom exam', err);
  }
};

export const deleteCustomExam = (examId: string): void => {
  try {
    const custom = localStorage.getItem(STORAGE_KEYS.CUSTOM_EXAMS);
    if (!custom) return;
    let customExams: Exam[] = JSON.parse(custom);
    customExams = customExams.filter(e => e.id !== examId);
    localStorage.setItem(STORAGE_KEYS.CUSTOM_EXAMS, JSON.stringify(customExams));
  } catch (err) {
    console.error('Error deleting exam', err);
  }
};

// Evaluate a single question based on its type
export const gradeQuestion = (question: Question, rawUserAnswer: any): QuestionScoreResult => {
  const maxScore = question.points;
  let score = 0;
  let isFullyCorrect = false;

  switch (question.type) {
    case 'multiple_choice': {
      const chosen = String(rawUserAnswer || '');
      if (chosen === question.correctAnswerId) {
        score = maxScore;
        isFullyCorrect = true;
      } else {
        score = 0;
      }
      return {
        questionId: question.id,
        questionType: question.type,
        score: Math.round(score * 100) / 100,
        maxScore,
        isFullyCorrect,
        userAnswer: chosen,
        correctAnswer: question.correctAnswerId,
        explanation: question.explanation,
      };
    }

    case 'true_false': {
      const userObj = (rawUserAnswer as Record<string, boolean | null>) || {};
      const statements = question.statements || [];
      let correctCount = 0;

      statements.forEach(st => {
        if (userObj[st.id] === st.isCorrect) {
          correctCount++;
        }
      });

      const totalCount = statements.length;
      if (totalCount > 0) {
        // Áp dụng tính điểm chuẩn Bộ GD&ĐT cho trắc nghiệm đúng sai 4 ý:
        // 1 ý đúng: 10% điểm (0.1/1.0), 2 ý: 25% (0.25/1.0), 3 ý: 50% (0.5/1.0), 4 ý: 100% (1.0/1.0)
        if (totalCount === 4) {
          if (correctCount === 1) score = maxScore * 0.1;
          else if (correctCount === 2) score = maxScore * 0.25;
          else if (correctCount === 3) score = maxScore * 0.5;
          else if (correctCount === 4) score = maxScore * 1.0;
          else score = 0;
        } else {
          score = (correctCount / totalCount) * maxScore;
        }
        isFullyCorrect = correctCount === totalCount;
      }

      return {
        questionId: question.id,
        questionType: question.type,
        score: Math.round(score * 100) / 100,
        maxScore,
        isFullyCorrect,
        userAnswer: userObj,
        correctAnswer: statements.reduce((acc, s) => ({ ...acc, [s.id]: s.isCorrect }), {}),
        explanation: question.explanation,
      };
    }

    case 'drag_drop': {
      const userObj = (rawUserAnswer as Record<string, string>) || {};
      let matchedCount = 0;
      let totalCount = 0;

      if (question.subtype === 'matching' && question.pairs) {
        totalCount = question.pairs.length;
        question.pairs.forEach(p => {
          if (userObj[p.id] === p.right) {
            matchedCount++;
          }
        });
      } else if (question.subtype === 'categorizing' && question.items) {
        totalCount = question.items.length;
        question.items.forEach(item => {
          if (userObj[item.id] === item.correctCategoryId) {
            matchedCount++;
          }
        });
      }

      if (totalCount > 0) {
        score = (matchedCount / totalCount) * maxScore;
        isFullyCorrect = matchedCount === totalCount;
      }

      return {
        questionId: question.id,
        questionType: question.type,
        score: Math.round(score * 100) / 100,
        maxScore,
        isFullyCorrect,
        userAnswer: userObj,
        correctAnswer: question.subtype === 'matching'
          ? question.pairs?.reduce((acc, p) => ({ ...acc, [p.id]: p.right }), {})
          : question.items?.reduce((acc, it) => ({ ...acc, [it.id]: it.correctCategoryId }), {}),
        explanation: question.explanation,
      };
    }

    case 'fill_blank': {
      const userObj = (rawUserAnswer as Record<string, string>) || {};
      const blanks = question.blanks || [];
      let correctCount = 0;

      blanks.forEach(b => {
        const userText = String(userObj[b.id] || '').trim().toLowerCase();
        const isMatched = b.acceptableAnswers.some(ans => ans.trim().toLowerCase() === userText);
        if (isMatched) {
          correctCount++;
        }
      });

      const totalCount = blanks.length;
      if (totalCount > 0) {
        score = (correctCount / totalCount) * maxScore;
        isFullyCorrect = correctCount === totalCount;
      }

      return {
        questionId: question.id,
        questionType: question.type,
        score: Math.round(score * 100) / 100,
        maxScore,
        isFullyCorrect,
        userAnswer: userObj,
        correctAnswer: blanks.reduce((acc, b) => ({ ...acc, [b.id]: b.acceptableAnswers.join(' / ') }), {}),
        explanation: question.explanation,
      };
    }

    default:
      return {
        questionId: (question as any).id,
        questionType: 'multiple_choice',
        score: 0,
        maxScore,
        isFullyCorrect: false,
        userAnswer: rawUserAnswer,
        correctAnswer: null,
      };
  }
};

export const calculateSubmissionResult = (
  exam: Exam,
  student: StudentInfo,
  answers: Record<string, any>,
  startTime: string,
  submitTime: string,
  durationSeconds: number
): ExamSubmission => {
  const scoreResults: QuestionScoreResult[] = [];
  let totalScore = 0;
  let maxTotalScore = 0;

  const gameFormatScores: Record<QuestionType, GameFormatScore> = {
    multiple_choice: { type: 'multiple_choice', name: 'Trò 1: Trắc nghiệm', score: 0, maxScore: 0, percentage: 0, correctCount: 0, totalCount: 0 },
    true_false: { type: 'true_false', name: 'Trò 2: Đúng / Sai', score: 0, maxScore: 0, percentage: 0, correctCount: 0, totalCount: 0 },
    drag_drop: { type: 'drag_drop', name: 'Trò 3: Kéo thả ghép nối', score: 0, maxScore: 0, percentage: 0, correctCount: 0, totalCount: 0 },
    fill_blank: { type: 'fill_blank', name: 'Trò 4: Điền khuyết', score: 0, maxScore: 0, percentage: 0, correctCount: 0, totalCount: 0 },
  };

  exam.questions.forEach(q => {
    const res = gradeQuestion(q, answers[q.id]);
    scoreResults.push(res);
    totalScore += res.score;
    maxTotalScore += res.maxScore;

    const g = gameFormatScores[q.type];
    if (g) {
      g.score += res.score;
      g.maxScore += res.maxScore;
      g.totalCount += 1;
      if (res.isFullyCorrect) {
        g.correctCount += 1;
      }
    }
  });

  // Quy chuẩn tổng điểm theo thang 10 nếu cần
  const rawPercentage = maxTotalScore > 0 ? (totalScore / maxTotalScore) * 100 : 0;
  const scaledScore = maxTotalScore > 0 ? Math.round(((totalScore / maxTotalScore) * 10) * 10) / 10 : 0;

  Object.values(gameFormatScores).forEach(g => {
    g.score = Math.round(g.score * 10) / 10;
    g.maxScore = Math.round(g.maxScore * 10) / 10;
    g.percentage = g.maxScore > 0 ? Math.round((g.score / g.maxScore) * 100) : 0;
  });

  let rank: ExamSubmission['rank'] = 'Cần cố gắng';
  if (scaledScore >= 9.0) rank = 'Xuất sắc';
  else if (scaledScore >= 8.0) rank = 'Giỏi';
  else if (scaledScore >= 6.5) rank = 'Khá';
  else if (scaledScore >= 5.0) rank = 'Trung bình';

  return {
    id: 'sub-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
    examId: exam.id,
    examTitle: exam.title,
    subject: exam.subject,
    grade: exam.grade,
    student,
    startTime,
    submitTime,
    durationSeconds,
    answers,
    scoreResults,
    totalScore: scaledScore,
    maxTotalScore: 10,
    scorePercentage: Math.round(rawPercentage),
    gameFormatScores,
    rank,
  };
};

export const getStoredSubmissions = (): ExamSubmission[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SUBMISSIONS);
    if (!raw) {
      // Seed with initial realistic class submissions for demonstration
      const seeded = generateSeedSubmissions();
      localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify(seeded));
      return seeded;
    }
    return JSON.parse(raw);
  } catch {
    return generateSeedSubmissions();
  }
};

export const saveSubmission = (submission: ExamSubmission): void => {
  try {
    const subs = getStoredSubmissions();
    subs.unshift(submission);
    localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify(subs));
  } catch (err) {
    console.error('Error saving submission', err);
  }
};

export const updateSubmissionFeedback = (submissionId: string, feedback: string): void => {
  try {
    const subs = getStoredSubmissions();
    const target = subs.find(s => s.id === submissionId);
    if (target) {
      target.teacherFeedback = feedback;
      target.feedbackGivenAt = new Date().toISOString();
      localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify(subs));
    }
  } catch (err) {
    console.error('Error updating feedback', err);
  }
};

export const deleteSubmission = (submissionId: string): void => {
  try {
    let subs = getStoredSubmissions();
    subs = subs.filter(s => s.id !== submissionId);
    localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify(subs));
  } catch (err) {
    console.error('Error deleting submission', err);
  }
};

export const clearAllSubmissions = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEYS.SUBMISSIONS);
  } catch {
    // ignore
  }
};

// Seed realistic data for instant demonstration in Teacher Portal
function generateSeedSubmissions(): ExamSubmission[] {
  const seedStudents = [
    { fullName: 'Nguyễn Trần Bảo Nam', className: '7A1', grade: 7 as const, gender: 'Nam' as const, schoolName: 'THCS Nguyễn Du', score: 9.6, rank: 'Xuất sắc' as const, time: 740 },
    { fullName: 'Trần Lê Minh Châu', className: '7A1', grade: 7 as const, gender: 'Nữ' as const, schoolName: 'THCS Nguyễn Du', score: 9.2, rank: 'Xuất sắc' as const, time: 820 },
    { fullName: 'Phạm Đức Anh Tuấn', className: '7A2', grade: 7 as const, gender: 'Nam' as const, schoolName: 'THCS Nguyễn Du', score: 8.5, rank: 'Giỏi' as const, time: 900 },
    { fullName: 'Lê Hoàng Quỳnh Anh', className: '7A2', grade: 7 as const, gender: 'Nữ' as const, schoolName: 'THCS Nguyễn Du', score: 8.0, rank: 'Giỏi' as const, time: 950 },
    { fullName: 'Vũ Quốc Hưng', className: '7A1', grade: 7 as const, gender: 'Nam' as const, schoolName: 'THCS Nguyễn Du', score: 7.2, rank: 'Khá' as const, time: 1020 },
    { fullName: 'Hoàng Ngọc Mai Khanh', className: '7A3', grade: 7 as const, gender: 'Nữ' as const, schoolName: 'THCS Nguyễn Du', score: 7.8, rank: 'Khá' as const, time: 890 },
    { fullName: 'Đỗ Tiến Đạt', className: '7A3', grade: 7 as const, gender: 'Nam' as const, schoolName: 'THCS Nguyễn Du', score: 6.4, rank: 'Khá' as const, time: 1100 },
    { fullName: 'Ngô Thanh Thảo', className: '7A2', grade: 7 as const, gender: 'Nữ' as const, schoolName: 'THCS Nguyễn Du', score: 5.6, rank: 'Trung bình' as const, time: 1150 },
    { fullName: 'Bùi Gia Huy', className: '7A3', grade: 7 as const, gender: 'Nam' as const, schoolName: 'THCS Nguyễn Du', score: 4.8, rank: 'Cần cố gắng' as const, time: 1180 },
    { fullName: 'Đặng Ngọc Minh', className: '6A1', grade: 6 as const, gender: 'Nữ' as const, schoolName: 'THCS Chu Văn An', score: 9.0, rank: 'Xuất sắc' as const, time: 650 },
    { fullName: 'Lương Thế Vinh', className: '6A1', grade: 6 as const, gender: 'Nam' as const, schoolName: 'THCS Chu Văn An', score: 8.7, rank: 'Giỏi' as const, time: 710 },
    { fullName: 'Trương Mỹ Linh', className: '8B1', grade: 8 as const, gender: 'Nữ' as const, schoolName: 'THCS Trưng Vương', score: 9.5, rank: 'Xuất sắc' as const, time: 800 },
    { fullName: 'Nguyễn Thành Long', className: '8B1', grade: 8 as const, gender: 'Nam' as const, schoolName: 'THCS Trưng Vương', score: 7.5, rank: 'Khá' as const, time: 850 },
    { fullName: 'Phan Thị Yến Nhi', className: '9C2', grade: 9 as const, gender: 'Nữ' as const, schoolName: 'THCS Lê Quý Đôn', score: 9.8, rank: 'Xuất sắc' as const, time: 780 },
    { fullName: 'Đinh Viết Quân', className: '9C2', grade: 9 as const, gender: 'Nam' as const, schoolName: 'THCS Lê Quý Đôn', score: 8.2, rank: 'Giỏi' as const, time: 830 },
  ];

  const now = Date.now();

  return seedStudents.map((s, idx) => {
    const exam = s.grade === 7 ? SAMPLE_EXAMS[0] : s.grade === 6 ? SAMPLE_EXAMS[1] : s.grade === 8 ? SAMPLE_EXAMS[2] : SAMPLE_EXAMS[3];
    const submitDate = new Date(now - (idx * 4 + 1) * 3600 * 1000).toISOString();
    const startDate = new Date(now - ((idx * 4 + 1) * 3600 * 1000 + s.time * 1000)).toISOString();

    const t1 = Math.min(3, Math.round((s.score / 10) * 3 * 10) / 10);
    const t2 = Math.min(2, Math.round((s.score / 10) * 2 * 10) / 10);
    const t3 = Math.min(3, Math.round((s.score / 10) * 3 * 10) / 10);
    const t4 = Math.min(2, Math.round((s.score / 10) * 2 * 10) / 10);

    return {
      id: `seed-sub-${idx + 1}`,
      examId: exam.id,
      examTitle: exam.title,
      subject: exam.subject,
      grade: s.grade,
      student: {
        fullName: s.fullName,
        className: s.className,
        grade: s.grade,
        gender: s.gender,
        schoolName: s.schoolName,
        studentCode: `HS-${s.grade}0${idx + 1}`,
      },
      startTime: startDate,
      submitTime: submitDate,
      durationSeconds: s.time,
      answers: {},
      scoreResults: [],
      totalScore: s.score,
      maxTotalScore: 10,
      scorePercentage: Math.round(s.score * 10),
      gameFormatScores: {
        multiple_choice: { type: 'multiple_choice', name: 'Trò 1: Trắc nghiệm', score: t1, maxScore: 3, percentage: Math.round((t1 / 3) * 100), correctCount: t1 >= 2.5 ? 3 : 2, totalCount: 3 },
        true_false: { type: 'true_false', name: 'Trò 2: Đúng / Sai', score: t2, maxScore: 2, percentage: Math.round((t2 / 2) * 100), correctCount: t2 >= 1.5 ? 1 : 0, totalCount: 1 },
        drag_drop: { type: 'drag_drop', name: 'Trò 3: Kéo thả ghép nối', score: t3, maxScore: 3, percentage: Math.round((t3 / 3) * 100), correctCount: t3 >= 2.5 ? 2 : 1, totalCount: 2 },
        fill_blank: { type: 'fill_blank', name: 'Trò 4: Điền khuyết', score: t4, maxScore: 2, percentage: Math.round((t4 / 2) * 100), correctCount: t4 >= 1.5 ? 1 : 0, totalCount: 1 },
      },
      rank: s.rank,
      teacherFeedback: s.score >= 9 ? 'Bài làm rất xuất sắc, nắm chắc cả 4 dạng kiến thức!' : s.score >= 7 ? 'Khá tốt, cần chú ý đọc kỹ các ý Đúng/Sai.' : 'Cần rèn luyện thêm phần Kéo thả và Điền từ.',
    };
  });
}
