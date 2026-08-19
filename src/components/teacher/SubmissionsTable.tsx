import React, { useState } from 'react';
import { Exam, ExamSubmission } from '../../types';
import { exportSubmissionsToExcel } from '../../utils/excelExport';
import { 
  Search, 
  Filter, 
  FileSpreadsheet, 
  Eye, 
  Trash2, 
  RotateCcw,
  Sparkles,
  MessageSquare
} from 'lucide-react';
import { sounds } from '../../utils/audio';

interface SubmissionsTableProps {
  submissions: ExamSubmission[];
  exams: Exam[];
  onViewDetail: (submission: ExamSubmission) => void;
  onDeleteSubmission: (submissionId: string) => void;
  onResetSeedData: () => void;
}

export const SubmissionsTable: React.FC<SubmissionsTableProps> = ({
  submissions,
  onViewDetail,
  onDeleteSubmission,
  onResetSeedData,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClass, setSelectedClass] = useState<string>('all');
  const [selectedGrade, setSelectedGrade] = useState<string>('all');
  const [selectedGender, setSelectedGender] = useState<string>('all');
  const [selectedRank, setSelectedRank] = useState<string>('all');

  // Distinct classes in dataset
  const classList = Array.from(new Set(submissions.map(s => s.student.className))).filter(Boolean).sort();

  // Filter logic
  const filteredSubmissions = submissions.filter(sub => {
    // Search
    const searchLow = searchTerm.toLowerCase();
    const matchesSearch = 
      sub.student.fullName.toLowerCase().includes(searchLow) ||
      (sub.student.studentCode && sub.student.studentCode.toLowerCase().includes(searchLow)) ||
      sub.student.className.toLowerCase().includes(searchLow) ||
      sub.examTitle.toLowerCase().includes(searchLow);

    if (!matchesSearch) return false;

    // Filter class
    if (selectedClass !== 'all' && sub.student.className !== selectedClass) return false;

    // Filter grade
    if (selectedGrade !== 'all' && String(sub.student.grade) !== selectedGrade) return false;

    // Filter gender
    if (selectedGender !== 'all' && sub.student.gender !== selectedGender) return false;

    // Filter rank
    if (selectedRank !== 'all' && sub.rank !== selectedRank) return false;

    return true;
  });

  const handleExportExcel = () => {
    sounds.playSelect();
    const suffix = selectedClass !== 'all' ? `Lop_${selectedClass}` : 'Toan_Truong';
    exportSubmissionsToExcel(filteredSubmissions, suffix);
  };

  const getRankBadge = (rank: ExamSubmission['rank']) => {
    switch (rank) {
      case 'Xuất sắc':
        return 'bg-amber-100 text-amber-900 border-amber-300 font-black';
      case 'Giỏi':
        return 'bg-emerald-100 text-emerald-900 border-emerald-300 font-bold';
      case 'Khá':
        return 'bg-blue-100 text-blue-900 border-blue-300 font-bold';
      case 'Trung bình':
        return 'bg-slate-100 text-slate-800 border-slate-300 font-medium';
      default:
        return 'bg-rose-100 text-rose-900 border-rose-300 font-medium';
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden space-y-4 p-6">
      
      {/* Header with Export & Filter Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            Bảng Quản Lý Kết Quả Bài Làm Học Sinh
          </h3>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Tìm kiếm, lọc danh sách học sinh, xem bài chi tiết và xuất báo cáo Excel
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onResetSeedData}
            title="Khôi phục danh sách mẫu đầy đủ"
            className="p-2.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-2xl border border-slate-200 transition-all text-xs font-semibold flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="hidden sm:inline">Nạp Dữ Liệu Mẫu</span>
          </button>

          {/* EXCEL EXPORT BUTTON */}
          <button
            type="button"
            onClick={handleExportExcel}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-2xl shadow-md shadow-emerald-600/30 transition-all flex items-center gap-2"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Xuất Báo Cáo Excel (.xlsx)</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {/* Search */}
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm theo họ tên, lớp, mã HS..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-2xl focus:border-indigo-600 focus:outline-none font-medium"
          />
        </div>

        {/* Filter Class */}
        <div>
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-2xl focus:border-indigo-600 focus:outline-none font-medium text-slate-700"
          >
            <option value="all">Tất cả các Lớp</option>
            {classList.map(cls => (
              <option key={cls} value={cls}>Lớp {cls}</option>
            ))}
          </select>
        </div>

        {/* Filter Grade */}
        <div>
          <select
            value={selectedGrade}
            onChange={(e) => setSelectedGrade(e.target.value)}
            className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-2xl focus:border-indigo-600 focus:outline-none font-medium text-slate-700"
          >
            <option value="all">Tất cả Khối</option>
            <option value="6">Khối 6</option>
            <option value="7">Khối 7</option>
            <option value="8">Khối 8</option>
            <option value="9">Khối 9</option>
          </select>
        </div>

        {/* Filter Gender */}
        <div>
          <select
            value={selectedGender}
            onChange={(e) => setSelectedGender(e.target.value)}
            className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-2xl focus:border-indigo-600 focus:outline-none font-medium text-slate-700"
          >
            <option value="all">Giới tính (Tất cả)</option>
            <option value="Nam">👦 Nam</option>
            <option value="Nữ">👧 Nữ</option>
          </select>
        </div>
      </div>

      {/* Results Count & Filter reset */}
      <div className="flex items-center justify-between text-xs font-bold text-slate-500 pt-1">
        <span>Hiển thị {filteredSubmissions.length} / {submissions.length} bài nộp</span>
        {(selectedClass !== 'all' || selectedGrade !== 'all' || selectedGender !== 'all' || searchTerm) && (
          <button
            onClick={() => {
              setSelectedClass('all');
              setSelectedGrade('all');
              setSelectedGender('all');
              setSelectedRank('all');
              setSearchTerm('');
            }}
            className="text-indigo-600 hover:underline"
          >
            Xóa bộ lọc
          </button>
        )}
      </div>

      {/* Submissions Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-black text-slate-500 uppercase tracking-wider">
              <th className="py-3.5 px-4">STT</th>
              <th className="py-3.5 px-4">Họ và Tên</th>
              <th className="py-3.5 px-4">Lớp</th>
              <th className="py-3.5 px-4">Giới tính</th>
              <th className="py-3.5 px-4">Đề Thi & Môn</th>
              <th className="py-3.5 px-4 text-center">Trò 1</th>
              <th className="py-3.5 px-4 text-center">Trò 2</th>
              <th className="py-3.5 px-4 text-center">Trò 3</th>
              <th className="py-3.5 px-4 text-center">Trò 4</th>
              <th className="py-3.5 px-4 text-right">Tổng Điểm</th>
              <th className="py-3.5 px-4 text-center">Xếp Loại</th>
              <th className="py-3.5 px-4 text-center">Thời Gian</th>
              <th className="py-3.5 px-4 text-center">Thao Tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium">
            {filteredSubmissions.length === 0 ? (
              <tr>
                <td colSpan={13} className="py-12 text-center text-slate-400">
                  Không tìm thấy kết quả nào phù hợp với bộ lọc.
                </td>
              </tr>
            ) : (
              filteredSubmissions.map((sub, idx) => {
                const min = Math.floor(sub.durationSeconds / 60);
                const sec = sub.durationSeconds % 60;

                return (
                  <tr key={sub.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 text-slate-400 font-mono text-xs">{idx + 1}</td>
                    
                    {/* Student Name */}
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900 flex items-center gap-1.5">
                        <span>{sub.student.fullName}</span>
                        {sub.teacherFeedback && (
                          <MessageSquare className="w-3.5 h-3.5 text-amber-500 fill-amber-100" title="Đã có nhận xét GV" />
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {sub.student.studentCode || 'HS'} • {sub.student.schoolName || 'THCS'}
                      </div>
                    </td>

                    {/* Class */}
                    <td className="py-3 px-4">
                      <span className="px-2 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-bold text-xs">
                        {sub.student.className}
                      </span>
                    </td>

                    {/* Gender */}
                    <td className="py-3 px-4 text-xs">
                      {sub.student.gender === 'Nữ' ? (
                        <span className="text-pink-600 font-semibold">👧 Nữ</span>
                      ) : (
                        <span className="text-blue-600 font-semibold">👦 Nam</span>
                      )}
                    </td>

                    {/* Exam Title */}
                    <td className="py-3 px-4 max-w-[200px]">
                      <p className="font-semibold text-slate-800 truncate text-xs" title={sub.examTitle}>
                        {sub.examTitle}
                      </p>
                      <span className="text-[10px] text-slate-400 font-bold uppercase">{sub.subject}</span>
                    </td>

                    {/* 4 Games Points */}
                    <td className="py-3 px-2 text-center text-xs font-mono font-bold text-indigo-700">
                      {sub.gameFormatScores.multiple_choice?.score ?? 0}
                    </td>
                    <td className="py-3 px-2 text-center text-xs font-mono font-bold text-teal-700">
                      {sub.gameFormatScores.true_false?.score ?? 0}
                    </td>
                    <td className="py-3 px-2 text-center text-xs font-mono font-bold text-purple-700">
                      {sub.gameFormatScores.drag_drop?.score ?? 0}
                    </td>
                    <td className="py-3 px-2 text-center text-xs font-mono font-bold text-amber-700">
                      {sub.gameFormatScores.fill_blank?.score ?? 0}
                    </td>

                    {/* Total Score */}
                    <td className="py-3 px-4 text-right">
                      <span className="text-base font-black text-slate-900">
                        {sub.totalScore}
                      </span>
                      <span className="text-[11px] text-slate-400 font-normal"> / 10</span>
                    </td>

                    {/* Rank */}
                    <td className="py-3 px-4 text-center">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] border ${getRankBadge(sub.rank)}`}>
                        {sub.rank}
                      </span>
                    </td>

                    {/* Duration */}
                    <td className="py-3 px-4 text-center text-xs text-slate-500 font-mono">
                      {min}:{sec < 10 ? '0' : ''}{sec}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onViewDetail(sub)}
                          className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                          title="Xem chi tiết bài làm & nhận xét"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`Bạn có chắc muốn xóa bài làm của học sinh ${sub.student.fullName}?`)) {
                              onDeleteSubmission(sub.id);
                            }
                          }}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                          title="Xóa bản ghi"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
