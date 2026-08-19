import React, { useState } from 'react';
import { Exam, ExamSubmission } from '../../types';
import { X, Award, CheckCircle2, MessageSquare, Save, User, Calendar, Clock } from 'lucide-react';
import { sounds } from '../../utils/audio';

interface StudentDetailModalProps {
  submission: ExamSubmission | null;
  exam?: Exam;
  onClose: () => void;
  onSaveFeedback: (submissionId: string, feedback: string) => void;
}

export const StudentDetailModal: React.FC<StudentDetailModalProps> = ({
  submission,
  exam,
  onClose,
  onSaveFeedback,
}) => {
  if (!submission) return null;

  const [feedback, setFeedback] = useState(submission.teacherFeedback || '');
  const [savedStatus, setSavedStatus] = useState(false);

  const handleSave = () => {
    sounds.playSelect();
    onSaveFeedback(submission.id, feedback);
    setSavedStatus(true);
    setTimeout(() => setSavedStatus(false), 2000);
  };

  const min = Math.floor(submission.durationSeconds / 60);
  const sec = submission.durationSeconds % 60;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 flex flex-col">
        
        {/* Modal Header */}
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-md px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-indigo-100 text-indigo-800">
                Chi Tiết Bài Thi
              </span>
              <span className="text-xs text-slate-400 font-semibold">
                ID: {submission.id}
              </span>
            </div>
            <h3 className="text-xl font-black text-slate-900 mt-1">
              {submission.student.fullName} - Lớp {submission.student.className}
            </h3>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-all"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6">
          
          {/* Top Meta info */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div>
              <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
                <User className="w-3.5 h-3.5" /> Giới tính
              </span>
              <p className="text-sm font-bold text-slate-800">{submission.student.gender}</p>
            </div>
            <div>
              <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Thời điểm nộp
              </span>
              <p className="text-sm font-bold text-slate-800">{new Date(submission.submitTime).toLocaleString('vi-VN')}</p>
            </div>
            <div>
              <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Thời gian làm
              </span>
              <p className="text-sm font-bold text-slate-800">{min}p {sec}s</p>
            </div>
            <div>
              <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
                <Award className="w-3.5 h-3.5" /> Điểm tổng
              </span>
              <p className="text-lg font-black text-indigo-600">{submission.totalScore} / 10 ({submission.rank})</p>
            </div>
          </div>

          {/* 4 Games Score Pill grid */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Điểm số chi tiết 4 dạng thức trò chơi:
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3 bg-indigo-50/70 border border-indigo-100 rounded-2xl">
                <span className="text-[11px] font-bold text-indigo-800">Trò 1: Trắc nghiệm</span>
                <p className="text-lg font-black text-indigo-700 mt-0.5">
                  {submission.gameFormatScores.multiple_choice?.score ?? 0} / {submission.gameFormatScores.multiple_choice?.maxScore ?? 0} đ
                </p>
              </div>
              <div className="p-3 bg-teal-50/70 border border-teal-100 rounded-2xl">
                <span className="text-[11px] font-bold text-teal-800">Trò 2: Đúng / Sai</span>
                <p className="text-lg font-black text-teal-700 mt-0.5">
                  {submission.gameFormatScores.true_false?.score ?? 0} / {submission.gameFormatScores.true_false?.maxScore ?? 0} đ
                </p>
              </div>
              <div className="p-3 bg-purple-50/70 border border-purple-100 rounded-2xl">
                <span className="text-[11px] font-bold text-purple-800">Trò 3: Kéo thả</span>
                <p className="text-lg font-black text-purple-700 mt-0.5">
                  {submission.gameFormatScores.drag_drop?.score ?? 0} / {submission.gameFormatScores.drag_drop?.maxScore ?? 0} đ
                </p>
              </div>
              <div className="p-3 bg-amber-50/70 border border-amber-100 rounded-2xl">
                <span className="text-[11px] font-bold text-amber-800">Trò 4: Điền khuyết</span>
                <p className="text-lg font-black text-amber-700 mt-0.5">
                  {submission.gameFormatScores.fill_blank?.score ?? 0} / {submission.gameFormatScores.fill_blank?.maxScore ?? 0} đ
                </p>
              </div>
            </div>
          </div>

          {/* Teacher Feedback Editor */}
          <div className="p-5 bg-amber-50/60 rounded-3xl border border-amber-200 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-amber-950 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-amber-600" />
                Lời nhận xét sư phạm của Giáo Viên:
              </label>
              {savedStatus && (
                <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Đã lưu nhận xét!
                </span>
              )}
            </div>
            <textarea
              rows={3}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Nhập nhận xét, biểu dương hoặc hướng dẫn ôn tập cho học sinh..."
              className="w-full p-3.5 bg-white border border-amber-300 rounded-2xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSave}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                Lưu Nhận Xét
              </button>
            </div>
          </div>

          {/* Questions Summary in Submission */}
          {exam && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Chi tiết từng câu hỏi trong đề:
              </h4>
              <div className="space-y-2">
                {exam.questions.map((q, idx) => {
                  const res = submission.scoreResults.find(r => r.questionId === q.id);
                  const isDone = res?.isFullyCorrect;

                  return (
                    <div key={q.id} className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-800">Câu {idx + 1}: {q.gameTitle}</span>
                        <p className="text-slate-500 line-clamp-1">{q.questionText}</p>
                      </div>
                      <span className={`px-2.5 py-1 rounded-lg font-bold flex-shrink-0 ${
                        isDone ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {res?.score ?? 0} / {q.points} đ
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold text-sm rounded-xl transition-all"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
