import React from 'react';
import { StudentInfo, ActiveTab } from '../types';
import { 
  GraduationCap, 
  UserCheck, 
  Volume2, 
  VolumeX, 
  Award, 
  BookOpen, 
  Edit3,
  Sparkles
} from 'lucide-react';
import { sounds } from '../utils/audio';

interface NavbarProps {
  currentTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  student: StudentInfo | null;
  onOpenStudentModal: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  isTeacherMode: boolean;
  onToggleTeacherMode: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  student,
  onOpenStudentModal,
  isMuted,
  onToggleMute,
  isTeacherMode,
  onToggleTeacherMode,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => onSelectTab(isTeacherMode ? 'teacher-dashboard' : 'student-home')}>
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 to-sky-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/30">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-black bg-gradient-to-r from-indigo-700 via-blue-600 to-sky-600 bg-clip-text text-transparent tracking-tight">
                  EduTest THCS
                </span>
                <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase bg-amber-100 text-amber-800 rounded-full border border-amber-300">
                  GDPT 2018
                </span>
              </div>
              <p className="text-[11px] font-semibold text-slate-400 -mt-0.5 hidden sm:block">
                Hệ thống kiểm tra 4 dạng thức tương tác
              </p>
            </div>
          </div>

          {/* Center Navigation for Student */}
          {!isTeacherMode && (
            <nav className="hidden md:flex items-center gap-1.5 bg-slate-100/90 p-1.5 rounded-2xl border border-slate-200">
              <button
                onClick={() => { sounds.playClick(); onSelectTab('student-home'); }}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                  currentTab === 'student-home'
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                }`}
              >
                <BookOpen className="w-4 h-4 text-indigo-600" />
                Kho Đề Kiểm Tra
              </button>

              <button
                onClick={() => { sounds.playClick(); onSelectTab('student-result'); }}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                  currentTab === 'student-result'
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                }`}
              >
                <Award className="w-4 h-4 text-amber-500" />
                Kết Quả & Điểm Số
              </button>
            </nav>
          )}

          {/* Right Action & Profile controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Audio Toggle */}
            <button
              onClick={onToggleMute}
              title={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
              className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-all active:scale-95"
            >
              {isMuted ? (
                <VolumeX className="w-5 h-5 text-slate-400" />
              ) : (
                <Volume2 className="w-5 h-5 text-indigo-600" />
              )}
            </button>

            {/* Student Info Pill (if in student mode) */}
            {!isTeacherMode && (
              student ? (
                <button
                  onClick={onOpenStudentModal}
                  className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-2xl bg-indigo-50/80 border border-indigo-200 hover:bg-indigo-100 transition-all text-left group"
                >
                  <div className="w-8 h-8 rounded-xl bg-indigo-100 text-slate-800 flex items-center justify-center font-bold text-base shadow-xs border border-indigo-200">
                    {student.avatar || (student.gender === 'Nữ' ? '👧' : '👦')}
                  </div>
                  <div className="hidden sm:block leading-tight">
                    <p className="text-xs font-bold text-slate-900 group-hover:text-indigo-700 flex items-center gap-1">
                      {student.fullName}
                      <Edit3 className="w-3 h-3 text-slate-400 group-hover:text-indigo-600" />
                    </p>
                    <p className="text-[11px] font-semibold text-indigo-600">
                      Lớp {student.className} • Khối {student.grade}
                    </p>
                  </div>
                </button>
              ) : (
                <button
                  onClick={onOpenStudentModal}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md shadow-indigo-600/20 transition-all"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Điền Thông Tin Học Sinh</span>
                </button>
              )
            )}

            {/* Teacher Mode Switch Button */}
            <button
              onClick={onToggleTeacherMode}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl font-bold text-xs sm:text-sm border transition-all ${
                isTeacherMode
                  ? 'bg-amber-500 hover:bg-amber-600 text-white border-amber-600 shadow-md shadow-amber-500/20 ring-2 ring-amber-400/40'
                  : 'bg-slate-900 hover:bg-slate-800 text-white border-slate-900 shadow-sm'
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
              <span>{isTeacherMode ? '👨‍🏫 Cổng Giáo Viên' : 'Chuyển Cổng Giáo Viên'}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
