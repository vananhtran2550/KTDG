import React, { useState } from 'react';
import { Exam, ExamSubmission } from '../../types';
import { ScoreAnalytics } from './ScoreAnalytics';
import { SubmissionsTable } from './SubmissionsTable';
import { ExamManager } from './ExamManager';
import { StudentDetailModal } from './StudentDetailModal';
import { 
  BarChart3, 
  Users, 
  BookOpen, 
  GraduationCap, 
  ArrowLeft,
  FileSpreadsheet
} from 'lucide-react';
import { sounds } from '../../utils/audio';
import { exportSubmissionsToExcel } from '../../utils/excelExport';

interface TeacherDashboardProps {
  exams: Exam[];
  submissions: ExamSubmission[];
  onSaveExam: (exam: Exam) => void;
  onDeleteExam: (examId: string) => void;
  onDeleteSubmission: (submissionId: string) => void;
  onUpdateFeedback: (submissionId: string, feedback: string) => void;
  onResetSeedData: () => void;
  onExitTeacherMode: () => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  exams,
  submissions,
  onSaveExam,
  onDeleteExam,
  onDeleteSubmission,
  onUpdateFeedback,
  onResetSeedData,
  onExitTeacherMode,
}) => {
  const [activeTab, setActiveTab] = useState<'analytics' | 'submissions' | 'exams'>('submissions');
  const [viewingSubmission, setViewingSubmission] = useState<ExamSubmission | null>(null);

  const activeExam = viewingSubmission 
    ? exams.find(e => e.id === viewingSubmission.examId) 
    : undefined;

  return (
    <div className="min-h-screen bg-slate-100/90 pb-20">
      
      {/* Top Banner for Teacher Portal */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white border-b border-slate-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center font-black shadow-lg shadow-amber-500/20">
                <GraduationCap className="w-7 h-7" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                    BẢNG ĐIỀU KHIỂN GIÁO VIÊN THCS
                  </h1>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-400/20 text-amber-300 border border-amber-400/30">
                    QUẢN TRỊ
                  </span>
                </div>
                <p className="text-xs text-slate-300 font-medium mt-0.5">
                  Theo dõi kết quả 4 dạng thức tương tác, thống kê lớp học & xuất báo cáo Excel
                </p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  sounds.playSelect();
                  exportSubmissionsToExcel(submissions, 'Toan_Bo');
                }}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md shadow-emerald-600/30 transition-all flex items-center gap-2"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Xuất Báo Cáo Excel</span>
              </button>

              <button
                type="button"
                onClick={onExitTeacherMode}
                className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm rounded-xl border border-white/20 transition-all flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Về Chế Độ Học Sinh</span>
              </button>
            </div>
          </div>

          {/* Sub Navigation Tabs */}
          <div className="flex items-center gap-2 mt-6 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => { sounds.playClick(); setActiveTab('submissions'); }}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all whitespace-nowrap ${
                activeTab === 'submissions'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-black'
                  : 'bg-white/10 text-slate-300 hover:bg-white/15 hover:text-white'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Quản Lý Bài Nộp ({submissions.length})</span>
            </button>

            <button
              type="button"
              onClick={() => { sounds.playClick(); setActiveTab('analytics'); }}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all whitespace-nowrap ${
                activeTab === 'analytics'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-black'
                  : 'bg-white/10 text-slate-300 hover:bg-white/15 hover:text-white'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Thống Kê & Phổ Điểm</span>
            </button>

            <button
              type="button"
              onClick={() => { sounds.playClick(); setActiveTab('exams'); }}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all whitespace-nowrap ${
                activeTab === 'exams'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-black'
                  : 'bg-white/10 text-slate-300 hover:bg-white/15 hover:text-white'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Kho & Soạn Thảo Đề Thi ({exams.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Dashboard Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        {activeTab === 'analytics' && (
          <ScoreAnalytics submissions={submissions} />
        )}

        {activeTab === 'submissions' && (
          <SubmissionsTable
            submissions={submissions}
            exams={exams}
            onViewDetail={(sub) => setViewingSubmission(sub)}
            onDeleteSubmission={onDeleteSubmission}
            onResetSeedData={onResetSeedData}
          />
        )}

        {activeTab === 'exams' && (
          <ExamManager
            exams={exams}
            onSaveExam={onSaveExam}
            onDeleteExam={onDeleteExam}
          />
        )}
      </main>

      {/* Student Submission Detail Modal */}
      {viewingSubmission && (
        <StudentDetailModal
          submission={viewingSubmission}
          exam={activeExam}
          onClose={() => setViewingSubmission(null)}
          onSaveFeedback={(id, fb) => {
            onUpdateFeedback(id, fb);
            // Update current viewing object as well
            setViewingSubmission(prev => prev ? { ...prev, teacherFeedback: fb } : null);
          }}
        />
      )}
    </div>
  );
};
