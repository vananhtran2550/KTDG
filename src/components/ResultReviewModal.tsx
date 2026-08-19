import React, { useEffect, useState } from 'react';
import { Exam, ExamSubmission } from '../types';
import confetti from 'canvas-confetti';
import { 
  Award, 
  Clock, 
  CheckCircle2, 
  RotateCcw, 
  ListOrdered, 
  Printer, 
  Sparkles,
  Zap,
  Target
} from 'lucide-react';
import { MultipleChoiceQuestion } from './questions/MultipleChoiceQuestion';
import { TrueFalseQuestion } from './questions/TrueFalseQuestion';
import { DragDropQuestion } from './questions/DragDropQuestion';
import { FillBlankQuestion } from './questions/FillBlankQuestion';
import { sounds } from '../utils/audio';

interface ResultReviewModalProps {
  submission: ExamSubmission;
  exam: Exam;
  onRetake: () => void;
  onBackToHome: () => void;
}

export const ResultReviewModal: React.FC<ResultReviewModalProps> = ({
  submission,
  exam,
  onRetake,
  onBackToHome,
}) => {
  const [activeTab, setActiveTab] = useState<'summary' | 'review'>('summary');

  // Trigger celebration confetti if good score
  useEffect(() => {
    if (submission.totalScore >= 7.0) {
      sounds.playVictory();
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  }, [submission.totalScore]);

  const min = Math.floor(submission.durationSeconds / 60);
  const sec = submission.durationSeconds % 60;

  const getRankBadgeStyle = (rank: ExamSubmission['rank']) => {
    switch (rank) {
      case 'Xuất sắc':
        return 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 border-amber-300';
      case 'Giỏi':
        return 'bg-gradient-to-r from-emerald-600 to-teal-500 text-white border-emerald-400';
      case 'Khá':
        return 'bg-gradient-to-r from-blue-600 to-indigo-500 text-white border-blue-400';
      case 'Trung bình':
        return 'bg-gradient-to-r from-slate-600 to-slate-500 text-white border-slate-400';
      default:
        return 'bg-gradient-to-r from-rose-600 to-orange-500 text-white border-rose-400';
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-100 py-8 px-4 sm:px-6 lg:px-8 print:p-0 print:bg-white">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Score Banner Hero Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-md border border-slate-200 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full blur-3xl -z-10" />

          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-slate-100">
            {/* Student & Exam Info */}
            <div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-black uppercase bg-indigo-100 text-indigo-800">
                  {submission.subject} • Khối {submission.grade}
                </span>
                <span className="text-xs text-slate-400 font-medium">
                  {new Date(submission.submitTime).toLocaleString('vi-VN')}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
                {submission.examTitle}
              </h1>
              <div className="flex items-center gap-4 mt-2 text-sm text-slate-600">
                <span>Học sinh: <strong className="text-slate-900">{submission.student.fullName}</strong></span>
                <span>•</span>
                <span>Lớp: <strong className="text-slate-900">{submission.student.className}</strong></span>
                <span>•</span>
                <span>Giới tính: <strong>{submission.student.gender}</strong></span>
              </div>
            </div>

            {/* Big Score Box */}
            <div className="flex flex-col items-center bg-gradient-to-b from-indigo-50 to-blue-50/50 p-5 rounded-3xl border-2 border-indigo-100 shadow-inner min-w-[170px]">
              <span className="text-xs font-black text-indigo-700 uppercase tracking-wider mb-1">
                Tổng Điểm Đạt Được
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-5xl font-black text-indigo-600 tracking-tight">
                  {submission.totalScore}
                </span>
                <span className="text-xl font-bold text-slate-400">/ 10</span>
              </div>
              <div className={`mt-2 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border shadow-xs ${getRankBadgeStyle(submission.rank)}`}>
                {submission.rank}
              </div>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6">
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">Tỉ lệ hoàn thành</p>
                <p className="text-lg font-black text-slate-800">{submission.scorePercentage}%</p>
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center flex-shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">Thời gian làm</p>
                <p className="text-lg font-black text-slate-800">{min}p {sec < 10 ? '0' : ''}{sec}s</p>
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">Câu làm đúng</p>
                <p className="text-lg font-black text-slate-800">
                  {submission.scoreResults.filter(r => r.isFullyCorrect).length} / {exam.questions.length}
                </p>
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center flex-shrink-0">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">Đánh giá chung</p>
                <p className="text-sm font-black text-slate-800 truncate">
                  {submission.totalScore >= 8 ? 'Xuất sắc' : submission.totalScore >= 5 ? 'Đạt yêu cầu' : 'Cần rèn luyện'}
                </p>
              </div>
            </div>
          </div>

          {/* Teacher feedback note if any */}
          {submission.teacherFeedback && (
            <div className="mt-6 p-4 rounded-2xl bg-amber-50/90 border border-amber-200 text-amber-950 text-sm">
              <span className="font-bold flex items-center gap-1.5 text-amber-900 mb-1">
                💬 Lời nhận xét của Giáo Viên:
              </span>
              <p className="italic font-medium">"{submission.teacherFeedback}"</p>
            </div>
          )}
        </div>

        {/* View Switcher Tabs (Summary vs Detail Review) */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-xs">
            <button
              onClick={() => setActiveTab('summary')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${
                activeTab === 'summary'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Award className="w-4 h-4" />
              Phân Tích 4 Dạng Trò Chơi
            </button>

            <button
              onClick={() => setActiveTab('review')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${
                activeTab === 'review'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ListOrdered className="w-4 h-4" />
              Xem Lại Chi Tiết Bài Làm
            </button>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-sm rounded-2xl shadow-xs transition-all"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">In Phiếu Điểm</span>
            </button>
            <button
              onClick={onRetake}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 text-indigo-700 font-bold text-sm rounded-2xl shadow-xs transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Làm Lại</span>
            </button>
            <button
              onClick={onBackToHome}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-2xl shadow-md shadow-indigo-500/20 transition-all"
            >
              Về Trang Chủ
            </button>
          </div>
        </div>

        {/* Tab 1: 4 Game Formats Detailed Breakdown */}
        {activeTab === 'summary' && (
          <div className="space-y-4">
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              Kết quả đánh giá theo 4 dạng thức tương tác
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Trò 1 */}
              <div className="bg-white p-5 rounded-3xl border border-indigo-100 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white font-black text-xs flex items-center justify-center">1</span>
                    <h4 className="font-bold text-slate-800 text-base">Trắc Nghiệm Khách Quan</h4>
                  </div>
                  <span className="font-black text-indigo-600 text-sm">
                    {submission.gameFormatScores.multiple_choice.score} / {submission.gameFormatScores.multiple_choice.maxScore} đ
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                  <div 
                    className="bg-indigo-600 h-full rounded-full transition-all"
                    style={{ width: `${submission.gameFormatScores.multiple_choice.percentage}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500 font-medium">
                  Đúng {submission.gameFormatScores.multiple_choice.correctCount} / {submission.gameFormatScores.multiple_choice.totalCount} câu trắc nghiệm nhiều lựa chọn.
                </p>
              </div>

              {/* Trò 2 */}
              <div className="bg-white p-5 rounded-3xl border border-teal-100 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-teal-600 text-white font-black text-xs flex items-center justify-center">2</span>
                    <h4 className="font-bold text-slate-800 text-base">Trắc Nghiệm Đúng / Sai</h4>
                  </div>
                  <span className="font-black text-teal-600 text-sm">
                    {submission.gameFormatScores.true_false.score} / {submission.gameFormatScores.true_false.maxScore} đ
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                  <div 
                    className="bg-teal-600 h-full rounded-full transition-all"
                    style={{ width: `${submission.gameFormatScores.true_false.percentage}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500 font-medium">
                  Đánh giá đúng sai theo ma trận lũy tiến chuẩn GDPT 2018.
                </p>
              </div>

              {/* Trò 3 */}
              <div className="bg-white p-5 rounded-3xl border border-purple-100 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-purple-600 text-white font-black text-xs flex items-center justify-center">3</span>
                    <h4 className="font-bold text-slate-800 text-base">Kéo Thả Ghép Nối & Phân Nhóm</h4>
                  </div>
                  <span className="font-black text-purple-600 text-sm">
                    {submission.gameFormatScores.drag_drop.score} / {submission.gameFormatScores.drag_drop.maxScore} đ
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                  <div 
                    className="bg-purple-600 h-full rounded-full transition-all"
                    style={{ width: `${submission.gameFormatScores.drag_drop.percentage}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500 font-medium">
                  Khả năng liên kết khái niệm và phân loại thực thể khoa học.
                </p>
              </div>

              {/* Trò 4 */}
              <div className="bg-white p-5 rounded-3xl border border-amber-100 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-amber-500 text-white font-black text-xs flex items-center justify-center">4</span>
                    <h4 className="font-bold text-slate-800 text-base">Thử Tài Điền Khuyết</h4>
                  </div>
                  <span className="font-black text-amber-600 text-sm">
                    {submission.gameFormatScores.fill_blank.score} / {submission.gameFormatScores.fill_blank.maxScore} đ
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                  <div 
                    className="bg-amber-500 h-full rounded-full transition-all"
                    style={{ width: `${submission.gameFormatScores.fill_blank.percentage}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500 font-medium">
                  Mức độ ghi nhớ thuật ngữ và hoàn thiện định nghĩa chính xác.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Full Detailed Question Review */}
        {activeTab === 'review' && (
          <div className="space-y-6">
            {exam.questions.map((q, idx) => {
              const res = submission.scoreResults.find(r => r.questionId === q.id);

              return (
                <div
                  key={q.id}
                  className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 space-y-4"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <span className="text-sm font-black text-slate-700">
                      Câu {idx + 1}: {q.gameTitle}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-black ${
                      res?.isFullyCorrect
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : res && res.score > 0
                        ? 'bg-amber-100 text-amber-800 border border-amber-300'
                        : 'bg-rose-100 text-rose-800 border border-rose-300'
                    }`}>
                      Điểm: {res?.score ?? 0} / {q.points}
                    </span>
                  </div>

                  {q.type === 'multiple_choice' && (
                    <MultipleChoiceQuestion
                      question={q}
                      questionNumber={idx + 1}
                      userAnswer={submission.answers[q.id]}
                      onChangeAnswer={() => {}}
                      isReviewMode={true}
                    />
                  )}

                  {q.type === 'true_false' && (
                    <TrueFalseQuestion
                      question={q}
                      questionNumber={idx + 1}
                      userAnswer={submission.answers[q.id]}
                      onChangeAnswer={() => {}}
                      isReviewMode={true}
                    />
                  )}

                  {q.type === 'drag_drop' && (
                    <DragDropQuestion
                      question={q}
                      questionNumber={idx + 1}
                      userAnswer={submission.answers[q.id]}
                      onChangeAnswer={() => {}}
                      isReviewMode={true}
                    />
                  )}

                  {q.type === 'fill_blank' && (
                    <FillBlankQuestion
                      question={q}
                      questionNumber={idx + 1}
                      userAnswer={submission.answers[q.id]}
                      onChangeAnswer={() => {}}
                      isReviewMode={true}
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
