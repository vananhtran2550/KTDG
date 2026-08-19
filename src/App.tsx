/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  StudentInfo, 
  Exam, 
  ExamSubmission, 
  ActiveTab, 
  Subject 
} from './types';
import { 
  getStoredStudentInfo, 
  saveStudentInfo, 
  getStoredMuteSound, 
  saveMuteSound, 
  getAllExams, 
  saveCustomExam, 
  deleteCustomExam, 
  getStoredSubmissions, 
  saveSubmission, 
  updateSubmissionFeedback, 
  deleteSubmission, 
  calculateSubmissionResult, 
  clearAllSubmissions 
} from './utils/storage';
import { sounds } from './utils/audio';
import { Navbar } from './components/Navbar';
import { StudentLoginModal } from './components/StudentLoginModal';
import { ExamCard } from './components/ExamCard';
import { ExamTakingView } from './components/ExamTakingView';
import { ResultReviewModal } from './components/ResultReviewModal';
import { TeacherDashboard } from './components/teacher/TeacherDashboard';
import { 
  Sparkles, 
  BookOpen, 
  Search, 
  CheckCircle2, 
  Layers, 
  HelpCircle, 
  Award, 
  ArrowRight,
  UserCheck,
  Calculator,
  FlaskConical,
  Globe,
  MessageSquareQuote,
  Laptop,
  Flame
} from 'lucide-react';

export default function App() {
  const [student, setStudent] = useState<StudentInfo | null>(null);
  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);
  const [currentTab, setCurrentTab] = useState<ActiveTab>('student-home');
  
  const [exams, setExams] = useState<Exam[]>([]);
  const [submissions, setSubmissions] = useState<ExamSubmission[]>([]);
  
  const [activeExam, setActiveExam] = useState<Exam | null>(null);
  const [examStartTime, setExamStartTime] = useState<string>('');
  const [latestSubmission, setLatestSubmission] = useState<ExamSubmission | null>(null);
  
  const [isTeacherMode, setIsTeacherMode] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  // Student filter controls
  const [selectedGradeFilter, setSelectedGradeFilter] = useState<number | 'all'>('all');
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('all');
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [searchExamText, setSearchExamText] = useState('');

  // Initial load
  useEffect(() => {
    const savedStudent = getStoredStudentInfo();
    if (savedStudent) {
      setStudent(savedStudent);
      setSelectedGradeFilter(savedStudent.grade);
    } else {
      // Auto open login modal for first-time students
      setIsStudentModalOpen(true);
    }

    const muted = getStoredMuteSound();
    setIsMuted(muted);
    sounds.isMuted = muted;

    setExams(getAllExams());
    setSubmissions(getStoredSubmissions());
  }, []);

  const handleSaveStudent = (info: StudentInfo) => {
    saveStudentInfo(info);
    setStudent(info);
    setSelectedGradeFilter(info.grade);
    setIsStudentModalOpen(false);
  };

  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    sounds.isMuted = next;
    saveMuteSound(next);
  };

  const handleStartExam = (exam: Exam) => {
    if (!student) {
      setIsStudentModalOpen(true);
      return;
    }
    sounds.playSelect();
    setActiveExam(exam);
    setExamStartTime(new Date().toISOString());
    setCurrentTab('exam-room');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitExam = (answers: Record<string, any>, durationSeconds: number) => {
    if (!activeExam || !student) return;

    const submitTime = new Date().toISOString();
    const result = calculateSubmissionResult(
      activeExam,
      student,
      answers,
      examStartTime,
      submitTime,
      durationSeconds
    );

    saveSubmission(result);
    setSubmissions(getStoredSubmissions());
    setLatestSubmission(result);
    setCurrentTab('student-result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveCustomExam = (exam: Exam) => {
    saveCustomExam(exam);
    setExams(getAllExams());
  };

  const handleDeleteExam = (examId: string) => {
    deleteCustomExam(examId);
    setExams(getAllExams());
  };

  const handleDeleteSubmission = (subId: string) => {
    deleteSubmission(subId);
    setSubmissions(getStoredSubmissions());
  };

  const handleUpdateFeedback = (subId: string, feedback: string) => {
    updateSubmissionFeedback(subId, feedback);
    setSubmissions(getStoredSubmissions());
  };

  const handleResetSeedData = () => {
    clearAllSubmissions();
    setSubmissions(getStoredSubmissions());
    alert('Đã khôi phục dữ liệu mẫu học sinh thành công!');
  };

  const handleSearchCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomCodeInput.trim()) return;
    const found = exams.find(e => e.code?.toLowerCase() === roomCodeInput.trim().toLowerCase());
    if (found) {
      handleStartExam(found);
    } else {
      alert(`Không tìm thấy đề thi với mã "${roomCodeInput}". Vui lòng kiểm tra lại.`);
    }
  };

  // Filter exams for student catalog
  const filteredExams = exams.filter(e => {
    if (selectedGradeFilter !== 'all' && e.grade !== selectedGradeFilter) return false;
    if (selectedSubjectFilter !== 'all' && e.subject !== selectedSubjectFilter) return false;
    if (searchExamText.trim()) {
      const q = searchExamText.toLowerCase();
      const match = e.title.toLowerCase().includes(q) || e.subject.toLowerCase().includes(q) || (e.code && e.code.toLowerCase().includes(q));
      if (!match) return false;
    }
    return true;
  });

  // Math exams count
  const mathExamsCount = exams.filter(e => e.subject === 'Toán học').length;

  // Student's personal past submissions
  const studentPastSubmissions = student 
    ? submissions.filter(s => s.student.fullName.toLowerCase() === student.fullName.toLowerCase())
    : [];

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 antialiased selection:bg-indigo-500 selection:text-white">
      
      {/* Top Navbar */}
      <Navbar
        currentTab={currentTab}
        onSelectTab={(tab) => {
          if (isTeacherMode && tab !== 'teacher-dashboard') {
            setIsTeacherMode(false);
          }
          setCurrentTab(tab);
        }}
        student={student}
        onOpenStudentModal={() => setIsStudentModalOpen(true)}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        isTeacherMode={isTeacherMode}
        onToggleTeacherMode={() => {
          sounds.playSelect();
          const nextMode = !isTeacherMode;
          setIsTeacherMode(nextMode);
          setCurrentTab(nextMode ? 'teacher-dashboard' : 'student-home');
        }}
      />

      {/* -------------------------------------------------------------
          VIEW 1: TEACHER DASHBOARD
      ------------------------------------------------------------- */}
      {isTeacherMode ? (
        <TeacherDashboard
          exams={exams}
          submissions={submissions}
          onSaveExam={handleSaveCustomExam}
          onDeleteExam={handleDeleteExam}
          onDeleteSubmission={handleDeleteSubmission}
          onUpdateFeedback={handleUpdateFeedback}
          onResetSeedData={handleResetSeedData}
          onExitTeacherMode={() => {
            setIsTeacherMode(false);
            setCurrentTab('student-home');
          }}
        />
      ) : currentTab === 'exam-room' && activeExam && student ? (
        /* -------------------------------------------------------------
            VIEW 2: EXAMINATION ROOM
        ------------------------------------------------------------- */
        <ExamTakingView
          exam={activeExam}
          student={student}
          onSubmit={handleSubmitExam}
          onExit={() => setCurrentTab('student-home')}
        />
      ) : currentTab === 'student-result' && latestSubmission ? (
        /* -------------------------------------------------------------
            VIEW 3: RESULT & SCORE REVIEW
        ------------------------------------------------------------- */
        <ResultReviewModal
          submission={latestSubmission}
          exam={exams.find(e => e.id === latestSubmission.examId) || exams[0]}
          onRetake={() => {
            const currentEx = exams.find(e => e.id === latestSubmission.examId);
            if (currentEx) handleStartExam(currentEx);
          }}
          onBackToHome={() => setCurrentTab('student-home')}
        />
      ) : (
        /* -------------------------------------------------------------
            VIEW 4: STUDENT HOME & EXAM SELECTION
        ------------------------------------------------------------- */
        <main className="pb-24">
          
          {/* Bright Hero Banner with 4-Game Highlight */}
          <section className="bg-gradient-to-br from-indigo-700 via-purple-600 to-blue-600 text-white relative overflow-hidden py-12 md:py-16 shadow-lg">
            <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:20px_20px]" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                
                {/* Left Hero Text */}
                <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-xs font-black uppercase tracking-wider text-yellow-300 shadow-md">
                    <Sparkles className="w-4 h-4 text-yellow-300 animate-spin" />
                    Chương trình giáo dục phổ thông THCS 2018
                  </div>

                  <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-tight">
                    Kiểm Tra - Đánh Giá <br className="hidden sm:inline" />
                    <span className="text-yellow-300 drop-shadow-sm">4 Trò Chơi Tương Tác</span> THCS
                  </h1>

                  <p className="text-sm sm:text-base text-indigo-100 max-w-2xl font-medium leading-relaxed">
                    Học mà chơi, chơi mà học! Vượt qua thử thách với:
                    <strong className="text-white"> Trắc nghiệm chọn đáp án</strong>, 
                    <strong className="text-white"> Phán đoán Đúng/Sai đa ý</strong>, 
                    <strong className="text-white"> Kéo thả ghép nối</strong> và 
                    <strong className="text-white"> Thử tài điền khuyết</strong>.
                  </p>

                  {/* Quick Student Badge / Call to action */}
                  <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                    {student ? (
                      <div className="inline-flex items-center gap-3.5 px-5 py-3 rounded-3xl bg-white/15 backdrop-blur-md border-2 border-white/30 shadow-lg">
                        <span className="text-3xl bg-white/20 rounded-2xl p-1 shadow-inner">
                          {student.avatar || (student.gender === 'Nữ' ? '👧' : '👦')}
                        </span>
                        <div className="text-left">
                          <p className="text-xs text-indigo-200 font-semibold">Học sinh đang tham gia:</p>
                          <p className="text-base font-black text-white">{student.fullName} • Lớp {student.className} (Khối {student.grade})</p>
                        </div>
                        <button
                          onClick={() => {
                            sounds.playSelect();
                            setIsStudentModalOpen(true);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 text-xs font-black shadow-xs transition-all ml-2"
                        >
                          Đổi Hồ Sơ
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          sounds.playSelect();
                          setIsStudentModalOpen(true);
                        }}
                        className="px-7 py-4 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-base rounded-2xl shadow-xl shadow-yellow-400/40 transition-all transform active:scale-95 flex items-center gap-2.5"
                      >
                        <UserCheck className="w-6 h-6" />
                        <span>Điền Họ Tên & Lớp Để Bắt Đầu</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Right Hero: 4 Interactive Format Cards */}
                <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
                  <div className="p-4 rounded-3xl bg-white/15 backdrop-blur-md border-2 border-white/25 hover:bg-white/25 transition-all space-y-1.5 shadow-lg">
                    <div className="w-9 h-9 rounded-2xl bg-indigo-500 text-white flex items-center justify-center font-black text-sm shadow-md">
                      1
                    </div>
                    <h3 className="font-black text-sm text-white">🎯 Trắc Nghiệm</h3>
                    <p className="text-[11px] text-indigo-100 font-medium">Chọn 1 đáp án chuẩn xác nhất với lời giải chi tiết</p>
                  </div>

                  <div className="p-4 rounded-3xl bg-white/15 backdrop-blur-md border-2 border-white/25 hover:bg-white/25 transition-all space-y-1.5 shadow-lg">
                    <div className="w-9 h-9 rounded-2xl bg-teal-500 text-white flex items-center justify-center font-black text-sm shadow-md">
                      2
                    </div>
                    <h3 className="font-black text-sm text-white">⚖️ Đúng / Sai</h3>
                    <p className="text-[11px] text-indigo-100 font-medium">Đánh giá 4 ý a, b, c, d theo ma trận GDPT mới</p>
                  </div>

                  <div className="p-4 rounded-3xl bg-white/15 backdrop-blur-md border-2 border-white/25 hover:bg-white/25 transition-all space-y-1.5 shadow-lg">
                    <div className="w-9 h-9 rounded-2xl bg-purple-500 text-white flex items-center justify-center font-black text-sm shadow-md">
                      3
                    </div>
                    <h3 className="font-black text-sm text-white">🧩 Kéo Thả Nối</h3>
                    <p className="text-[11px] text-indigo-100 font-medium">Ghép công thức, định nghĩa và phân loại nhóm</p>
                  </div>

                  <div className="p-4 rounded-3xl bg-white/15 backdrop-blur-md border-2 border-white/25 hover:bg-white/25 transition-all space-y-1.5 shadow-lg">
                    <div className="w-9 h-9 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center font-black text-sm shadow-md">
                      4
                    </div>
                    <h3 className="font-black text-sm text-white">✏️ Điền Khuyết</h3>
                    <p className="text-[11px] text-indigo-100 font-medium">Hoàn thiện định lý với ngân hàng từ khóa gợi ý</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* DEDICATED MATH PRACTICE HIGHLIGHT BANNER */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-20">
            <div className="bg-gradient-to-r from-blue-700 via-indigo-600 to-purple-700 rounded-3xl p-5 sm:p-6 text-white shadow-2xl border-4 border-white/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center text-2xl shadow-lg flex-shrink-0">
                  📐
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-400 text-slate-950">
                      ĐẶC BIỆT
                    </span>
                    <h3 className="text-lg sm:text-xl font-black text-white">
                      Góc Ôn Luyện Toán Học Toàn Diện (Khối 6, 7, 8, 9)
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-indigo-100 font-medium mt-0.5">
                    Đầy đủ các chuyên đề: Số nguyên, Phân số, Số hữu tỉ, Pythagore, Hằng đẳng thức, Thalès, Căn bậc hai & Hệ thức lượng.
                  </p>
                </div>
              </div>

              {/* Quick Math Grade Jump */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    setSelectedSubjectFilter('Toán học');
                    setSelectedGradeFilter('all');
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all ${
                    selectedSubjectFilter === 'Toán học' && selectedGradeFilter === 'all'
                      ? 'bg-amber-400 text-slate-950 shadow-md'
                      : 'bg-white/20 hover:bg-white/30 text-white'
                  }`}
                >
                  Tất cả Toán ({mathExamsCount})
                </button>
                {([6, 7, 8, 9] as const).map(g => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      setSelectedSubjectFilter('Toán học');
                      setSelectedGradeFilter(g);
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all ${
                      selectedSubjectFilter === 'Toán học' && selectedGradeFilter === g
                        ? 'bg-amber-400 text-slate-950 shadow-md scale-105'
                        : 'bg-white/20 hover:bg-white/30 text-white'
                    }`}
                  >
                    Toán {g}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Search Room Code & Subject Filter Bar */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
            <div className="bg-white rounded-3xl p-5 md:p-6 shadow-md border-2 border-slate-200/80 space-y-4">
              
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                {/* Search Exam Text */}
                <div className="md:col-span-5 relative">
                  <Search className="w-5 h-5 text-indigo-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchExamText}
                    onChange={(e) => setSearchExamText(e.target.value)}
                    placeholder="Tìm tên bài kiểm tra, công thức, môn học..."
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-2xl text-sm font-bold text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>

                {/* Grade Filter Buttons */}
                <div className="md:col-span-4 flex items-center gap-1.5 overflow-x-auto pb-1">
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      setSelectedGradeFilter('all');
                    }}
                    className={`px-3.5 py-2.5 rounded-2xl text-xs font-black transition-all ${
                      selectedGradeFilter === 'all'
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25 scale-105'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    Tất Cả Khối
                  </button>
                  {([6, 7, 8, 9] as const).map(g => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => {
                        sounds.playClick();
                        setSelectedGradeFilter(g);
                      }}
                      className={`px-3.5 py-2.5 rounded-2xl text-xs font-black transition-all ${
                        selectedGradeFilter === g
                          ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25 scale-105'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      Khối {g}
                    </button>
                  ))}
                </div>

                {/* Direct Room Code Entry */}
                <form onSubmit={handleSearchCode} className="md:col-span-3 flex gap-2">
                  <input
                    type="text"
                    value={roomCodeInput}
                    onChange={(e) => setRoomCodeInput(e.target.value)}
                    placeholder="Mã đề (VD: TOAN7-SHT01)..."
                    className="flex-1 px-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-2xl text-xs uppercase font-black text-indigo-700 focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black rounded-2xl transition-all flex items-center gap-1 shadow-md shadow-indigo-600/20"
                  >
                    <span>Vào</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>

              {/* Subject quick colorful pills */}
              <div className="flex items-center gap-2 overflow-x-auto pt-3 border-t border-slate-100">
                <span className="text-xs font-black text-slate-400 flex-shrink-0 uppercase tracking-wider">Môn học:</span>
                
                <button
                  type="button"
                  onClick={() => { sounds.playClick(); setSelectedSubjectFilter('all'); }}
                  className={`px-3.5 py-2 rounded-2xl text-xs font-black transition-all whitespace-nowrap ${
                    selectedSubjectFilter === 'all'
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  🌈 Tất Cả Môn
                </button>

                <button
                  type="button"
                  onClick={() => { sounds.playClick(); setSelectedSubjectFilter('Toán học'); }}
                  className={`px-3.5 py-2 rounded-2xl text-xs font-black transition-all whitespace-nowrap flex items-center gap-1.5 ${
                    selectedSubjectFilter === 'Toán học'
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-indigo-500/25 ring-2 ring-indigo-400'
                      : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200'
                  }`}
                >
                  <Calculator className="w-3.5 h-3.5" />
                  <span>📐 Toán Học ({mathExamsCount})</span>
                </button>

                <button
                  type="button"
                  onClick={() => { sounds.playClick(); setSelectedSubjectFilter('Khoa học Tự nhiên'); }}
                  className={`px-3.5 py-2 rounded-2xl text-xs font-black transition-all whitespace-nowrap flex items-center gap-1.5 ${
                    selectedSubjectFilter === 'Khoa học Tự nhiên'
                      ? 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-md shadow-teal-500/25 ring-2 ring-teal-400'
                      : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                  }`}
                >
                  <FlaskConical className="w-3.5 h-3.5" />
                  <span>🌿 KHTN</span>
                </button>

                <button
                  type="button"
                  onClick={() => { sounds.playClick(); setSelectedSubjectFilter('Lịch sử & Địa lí'); }}
                  className={`px-3.5 py-2 rounded-2xl text-xs font-black transition-all whitespace-nowrap flex items-center gap-1.5 ${
                    selectedSubjectFilter === 'Lịch sử & Địa lí'
                      ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-md shadow-amber-500/25 ring-2 ring-amber-400'
                      : 'bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>🌍 Lịch Sử - Địa Lí</span>
                </button>

                <button
                  type="button"
                  onClick={() => { sounds.playClick(); setSelectedSubjectFilter('Tiếng Anh'); }}
                  className={`px-3.5 py-2 rounded-2xl text-xs font-black transition-all whitespace-nowrap flex items-center gap-1.5 ${
                    selectedSubjectFilter === 'Tiếng Anh'
                      ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-md shadow-pink-500/25 ring-2 ring-pink-400'
                      : 'bg-pink-50 text-pink-700 hover:bg-pink-100 border border-pink-200'
                  }`}
                >
                  <MessageSquareQuote className="w-3.5 h-3.5" />
                  <span>💬 Tiếng Anh</span>
                </button>
              </div>
            </div>
          </section>

          {/* Exam Cards Grid */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                  <BookOpen className="w-7 h-7 text-indigo-600" />
                  Danh Sách Đề Kiểm Tra ({filteredExams.length})
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 font-bold mt-0.5">
                  Được thiết kế chuẩn cấu trúc 4 trò chơi giúp học sinh vừa học vừa chơi hứng thú
                </p>
              </div>
              <span className="text-xs font-black text-indigo-700 bg-indigo-100 px-3.5 py-1.5 rounded-full border border-indigo-200">
                {selectedSubjectFilter !== 'all' ? selectedSubjectFilter : 'Tất Cả Môn'} • {selectedGradeFilter !== 'all' ? `Khối ${selectedGradeFilter}` : 'Tất Cả Khối'}
              </span>
            </div>

            {filteredExams.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border-2 border-slate-200 space-y-3 shadow-sm">
                <div className="w-16 h-16 rounded-full bg-indigo-50 text-indigo-500 flex items-center justify-center mx-auto text-3xl">
                  🔍
                </div>
                <h3 className="text-lg font-black text-slate-800">Không tìm thấy bài kiểm tra nào phù hợp</h3>
                <p className="text-xs text-slate-500 font-semibold">Thử đổi môn học, chọn khối lớp khác hoặc xóa từ khóa tìm kiếm</p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedGradeFilter('all');
                    setSelectedSubjectFilter('all');
                    setSearchExamText('');
                  }}
                  className="px-5 py-2.5 bg-indigo-600 text-white text-xs font-black rounded-xl shadow-sm"
                >
                  Xem Tất Cả Bài Thi
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredExams.map(exam => (
                  <ExamCard
                    key={exam.id}
                    exam={exam}
                    onStart={handleStartExam}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Student's Recent Submissions History (if any) */}
          {student && studentPastSubmissions.length > 0 && (
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                  <Award className="w-6 h-6 text-amber-500" />
                  Lịch Sử Làm Bài Của {student.fullName} ({studentPastSubmissions.length} bài)
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {studentPastSubmissions.map(sub => (
                  <div
                    key={sub.id}
                    onClick={() => {
                      setLatestSubmission(sub);
                      setCurrentTab('student-result');
                    }}
                    className="bg-white p-5 rounded-3xl border-2 border-slate-200 hover:border-indigo-400 hover:shadow-xl transition-all cursor-pointer flex items-center justify-between gap-3 group transform hover:-translate-y-0.5"
                  >
                    <div>
                      <span className="text-[10px] font-black uppercase text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100">
                        {sub.subject}
                      </span>
                      <h4 className="font-black text-slate-800 text-sm mt-2 line-clamp-1 group-hover:text-indigo-600">
                        {sub.examTitle}
                      </h4>
                      <p className="text-xs text-slate-400 font-semibold mt-1">
                        {new Date(sub.submitTime).toLocaleDateString('vi-VN')} • Xếp loại {sub.rank}
                      </p>
                    </div>

                    <div className="text-right flex-shrink-0 bg-slate-50 px-3 py-2 rounded-2xl border border-slate-100">
                      <span className="text-2xl font-black text-indigo-600">{sub.totalScore}</span>
                      <span className="text-xs text-slate-400 font-bold">/10</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      )}

      {/* Student Info Modal */}
      <StudentLoginModal
        isOpen={isStudentModalOpen}
        onClose={student ? () => setIsStudentModalOpen(false) : undefined}
        onSave={handleSaveStudent}
        initialInfo={student}
      />
    </div>
  );
}
