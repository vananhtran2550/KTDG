import React, { useState, useEffect } from 'react';
import { Exam, StudentInfo, Question } from '../types';
import { MultipleChoiceQuestion } from './questions/MultipleChoiceQuestion';
import { TrueFalseQuestion } from './questions/TrueFalseQuestion';
import { DragDropQuestion } from './questions/DragDropQuestion';
import { FillBlankQuestion } from './questions/FillBlankQuestion';
import { sounds } from '../utils/audio';
import { 
  Clock, 
  Send, 
  Flag, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles,
  Gamepad2
} from 'lucide-react';

interface ExamTakingViewProps {
  exam: Exam;
  student: StudentInfo;
  onSubmit: (answers: Record<string, any>, durationSeconds: number) => void;
  onExit: () => void;
}

export const ExamTakingView: React.FC<ExamTakingViewProps> = ({
  exam,
  student,
  onSubmit,
  onExit,
}) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<Record<string, boolean>>({});
  const [remainingSeconds, setRemainingSeconds] = useState(exam.durationMinutes * 60);
  const [totalElapsedTime, setTotalElapsedTime] = useState(0);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);

  const currentQuestion = exam.questions[currentQuestionIndex];

  // Timer countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setRemainingSeconds(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleFinalSubmit(); // Time is up!
          return 0;
        }
        return prev - 1;
      });
      setTotalElapsedTime(prev => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleUpdateAnswer = (qId: string, answerData: any) => {
    setAnswers(prev => ({
      ...prev,
      [qId]: answerData,
    }));
  };

  const handleToggleFlag = (qId: string) => {
    sounds.playClick();
    setFlaggedQuestions(prev => ({
      ...prev,
      [qId]: !prev[qId],
    }));
  };

  const isQuestionAnswered = (q: Question): boolean => {
    const ans = answers[q.id];
    if (!ans) return false;

    if (q.type === 'multiple_choice') {
      return typeof ans === 'string' && ans.length > 0;
    }
    if (q.type === 'true_false') {
      const keys = Object.keys(ans);
      return keys.length > 0 && keys.length === q.statements.length;
    }
    if (q.type === 'drag_drop') {
      const keys = Object.keys(ans);
      const expectedCount = q.subtype === 'matching' ? (q.pairs?.length || 0) : (q.items?.length || 0);
      return keys.length > 0 && keys.length === expectedCount;
    }
    if (q.type === 'fill_blank') {
      const filledBlanks = Object.values(ans).filter(v => typeof v === 'string' && v.trim().length > 0);
      return filledBlanks.length === q.blanks.length;
    }
    return false;
  };

  const answeredCount = exam.questions.filter(isQuestionAnswered).length;
  const progressPercent = Math.round((answeredCount / exam.questions.length) * 100);

  const handleFinalSubmit = () => {
    sounds.playVictory();
    onSubmit(answers, totalElapsedTime);
  };

  // Format time
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const isTimeRunningOut = remainingSeconds < 120; // less than 2 mins

  const getGameFormatBadge = (type: Question['type']) => {
    switch (type) {
      case 'multiple_choice':
        return { label: 'Trò 1: Trắc Nghiệm', bg: 'bg-indigo-100 text-indigo-800 border-indigo-200' };
      case 'true_false':
        return { label: 'Trò 2: Đúng / Sai', bg: 'bg-teal-100 text-teal-800 border-teal-200' };
      case 'drag_drop':
        return { label: 'Trò 3: Kéo Thả', bg: 'bg-purple-100 text-purple-800 border-purple-200' };
      case 'fill_blank':
        return { label: 'Trò 4: Điền Khuyết', bg: 'bg-amber-100 text-amber-800 border-amber-200' };
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 pb-16">
      {/* Top sticky bar: Exam title, Timer, Student Info & Submit */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
          
          {/* Exam details */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                if (confirm('Bạn có chắc muốn tạm dừng và thoát khỏi bài thi? Kết quả chưa nộp sẽ không được lưu.')) {
                  onExit();
                }
              }}
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-all"
              title="Thoát phòng thi"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-slate-900 text-base md:text-lg truncate max-w-[280px] md:max-w-md">
                  {exam.title}
                </span>
                <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
                  {exam.subject}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                Thí sinh: <span className="font-bold text-slate-800">{student.fullName}</span> • Lớp: <span className="font-bold text-slate-800">{student.className}</span> ({student.gender})
              </p>
            </div>
          </div>

          {/* Right: Timer & Submit Action */}
          <div className="flex items-center gap-3 ml-auto">
            {/* Countdown timer */}
            <div
              className={`flex items-center gap-2 px-4 py-2 rounded-2xl border-2 font-mono font-black text-lg transition-all ${
                isTimeRunningOut
                  ? 'bg-rose-50 border-rose-500 text-rose-600 animate-pulse ring-4 ring-rose-200'
                  : 'bg-slate-50 border-slate-300 text-slate-800'
              }`}
            >
              <Clock className={`w-5 h-5 ${isTimeRunningOut ? 'text-rose-500 animate-spin' : 'text-indigo-600'}`} />
              <span>
                {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
              </span>
            </div>

            {/* Submit button */}
            <button
              type="button"
              onClick={() => {
                sounds.playSelect();
                setShowSubmitConfirm(true);
              }}
              className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-sm rounded-2xl shadow-md shadow-emerald-600/30 flex items-center gap-2 transition-all transform active:scale-95 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Nộp Bài</span>
            </button>
          </div>
        </div>

        {/* Global Progress Bar */}
        <div className="w-full bg-slate-200 h-1.5 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 via-teal-500 to-emerald-500 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Left Column: Interactive Question Box (3 cols on desktop) */}
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80">
              
              {/* Question Header meta */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-5 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-black text-sm shadow-xs">
                    {currentQuestionIndex + 1}
                  </div>
                  <div>
                    <span className={`px-3 py-1 rounded-xl text-xs font-black uppercase border ${getGameFormatBadge(currentQuestion.type).bg}`}>
                      {currentQuestion.gameTitle || getGameFormatBadge(currentQuestion.type).label}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {/* Flag button */}
                  <button
                    type="button"
                    onClick={() => handleToggleFlag(currentQuestion.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                      flaggedQuestions[currentQuestion.id]
                        ? 'bg-amber-100 border-amber-300 text-amber-900 ring-2 ring-amber-400'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Flag className={`w-3.5 h-3.5 ${flaggedQuestions[currentQuestion.id] ? 'fill-amber-500 text-amber-600' : ''}`} />
                    <span>{flaggedQuestions[currentQuestion.id] ? 'Đã đánh dấu xem lại' : 'Đánh dấu xem lại'}</span>
                  </button>
                </div>
              </div>

              {/* Dynamic Question Renderer */}
              <div className="min-h-[280px]">
                {currentQuestion.type === 'multiple_choice' && (
                  <MultipleChoiceQuestion
                    question={currentQuestion}
                    questionNumber={currentQuestionIndex + 1}
                    userAnswer={answers[currentQuestion.id]}
                    onChangeAnswer={(optId) => handleUpdateAnswer(currentQuestion.id, optId)}
                  />
                )}

                {currentQuestion.type === 'true_false' && (
                  <TrueFalseQuestion
                    question={currentQuestion}
                    questionNumber={currentQuestionIndex + 1}
                    userAnswer={answers[currentQuestion.id]}
                    onChangeAnswer={(ans) => handleUpdateAnswer(currentQuestion.id, ans)}
                  />
                )}

                {currentQuestion.type === 'drag_drop' && (
                  <DragDropQuestion
                    question={currentQuestion}
                    questionNumber={currentQuestionIndex + 1}
                    userAnswer={answers[currentQuestion.id]}
                    onChangeAnswer={(ans) => handleUpdateAnswer(currentQuestion.id, ans)}
                  />
                )}

                {currentQuestion.type === 'fill_blank' && (
                  <FillBlankQuestion
                    question={currentQuestion}
                    questionNumber={currentQuestionIndex + 1}
                    userAnswer={answers[currentQuestion.id]}
                    onChangeAnswer={(ans) => handleUpdateAnswer(currentQuestion.id, ans)}
                  />
                )}
              </div>

              {/* Navigation Footer Controls */}
              <div className="flex items-center justify-between pt-8 mt-8 border-t border-slate-100">
                <button
                  type="button"
                  disabled={currentQuestionIndex === 0}
                  onClick={() => {
                    sounds.playClick();
                    setCurrentQuestionIndex(prev => Math.max(0, prev - 1));
                  }}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl font-bold text-sm transition-all ${
                    currentQuestionIndex === 0
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      : 'bg-white border-2 border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Câu trước</span>
                </button>

                <div className="text-xs font-bold text-slate-500">
                  Câu {currentQuestionIndex + 1} / {exam.questions.length}
                </div>

                {currentQuestionIndex < exam.questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      setCurrentQuestionIndex(prev => Math.min(exam.questions.length - 1, prev + 1));
                    }}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-2xl font-bold text-sm bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-500/20 transition-all active:scale-95"
                  >
                    <span>Câu tiếp theo</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playSelect();
                      setShowSubmitConfirm(true);
                    }}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-2xl font-bold text-sm bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/30 transition-all active:scale-95"
                  >
                    <span>Hoàn thành & Nộp</span>
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Question Navigator & 4-Game Summary Palette */}
          <div className="space-y-6">
            {/* Question Matrix */}
            <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200/80 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="font-black text-slate-800 text-sm uppercase flex items-center gap-2">
                  <Gamepad2 className="w-4 h-4 text-indigo-600" />
                  Danh Sách Câu Hỏi
                </h3>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                  {answeredCount}/{exam.questions.length} đã làm
                </span>
              </div>

              {/* Palette Grid */}
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                {exam.questions.map((q, idx) => {
                  const isCurrent = idx === currentQuestionIndex;
                  const isAnswered = isQuestionAnswered(q);
                  const isFlagged = flaggedQuestions[q.id];

                  let btnStyle = 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100';
                  if (isCurrent) {
                    btnStyle = 'ring-2 ring-indigo-600 border-indigo-600 font-black text-indigo-900 bg-indigo-50';
                  } else if (isAnswered) {
                    btnStyle = 'bg-emerald-500 border-emerald-600 text-white font-bold shadow-xs';
                  }

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        sounds.playClick();
                        setCurrentQuestionIndex(idx);
                      }}
                      className={`h-11 rounded-xl border-2 font-bold text-sm transition-all relative flex items-center justify-center ${btnStyle}`}
                    >
                      <span>{idx + 1}</span>

                      {/* Flag pin */}
                      {isFlagged && (
                        <span className="absolute -top-1 -right-1 w-3 h-3 bg-amber-500 rounded-full ring-2 ring-white" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Legend notes */}
              <div className="pt-3 border-t border-slate-100 space-y-2 text-xs font-medium text-slate-600">
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-md bg-emerald-500" />
                  <span>Đã trả lời ({answeredCount})</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-md bg-slate-100 border border-slate-300" />
                  <span>Chưa trả lời ({exam.questions.length - answeredCount})</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-md bg-amber-500" />
                  <span>Đánh dấu xem lại ({Object.values(flaggedQuestions).filter(Boolean).length})</span>
                </div>
              </div>
            </div>

            {/* Structure of 4 Game Formats */}
            <div className="bg-gradient-to-br from-indigo-50 via-sky-50 to-blue-50 rounded-3xl p-5 border border-indigo-100 space-y-3">
              <div className="flex items-center gap-2 text-indigo-900 font-bold text-xs uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                Cấu trúc 4 trò chơi
              </div>
              <ul className="space-y-2 text-xs font-medium text-slate-700">
                <li className="flex items-center justify-between p-2 bg-white/80 rounded-xl">
                  <span>Trò 1: Trắc nghiệm khách quan</span>
                  <span className="font-bold text-indigo-700">A, B, C, D</span>
                </li>
                <li className="flex items-center justify-between p-2 bg-white/80 rounded-xl">
                  <span>Trò 2: Trắc nghiệm Đúng / Sai</span>
                  <span className="font-bold text-teal-700">Đ / S</span>
                </li>
                <li className="flex items-center justify-between p-2 bg-white/80 rounded-xl">
                  <span>Trò 3: Kéo thả nội dung</span>
                  <span className="font-bold text-purple-700">Ghép & Nhóm</span>
                </li>
                <li className="flex items-center justify-between p-2 bg-white/80 rounded-xl">
                  <span>Trò 4: Điền khuyết</span>
                  <span className="font-bold text-amber-700">Ô từ khóa</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </main>

      {/* Submit Confirmation Dialog */}
      {showSubmitConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200 text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div>
              <h3 className="text-xl font-black text-slate-900">Xác Nhận Nộp Bài Thi</h3>
              <p className="text-sm text-slate-600 mt-1">
                Bạn đã hoàn thành <strong className="text-emerald-700">{answeredCount}</strong> / <strong>{exam.questions.length}</strong> câu hỏi.
              </p>
            </div>

            {answeredCount < exam.questions.length && (
              <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl text-amber-800 text-xs font-semibold flex items-center gap-2 text-left">
                <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
                <span>
                  Bạn vẫn còn <strong>{exam.questions.length - answeredCount} câu chưa làm</strong>. Bạn có chắc chắn muốn nộp bài ngay?
                </span>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowSubmitConfirm(false)}
                className="flex-1 py-3 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition-all"
              >
                Tiếp tục làm bài
              </button>
              <button
                type="button"
                onClick={handleFinalSubmit}
                className="flex-1 py-3 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-lg shadow-emerald-600/30 transition-all"
              >
                Xác nhận nộp
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
