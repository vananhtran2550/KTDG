import React, { useState, useEffect } from 'react';
import { Gender, StudentInfo } from '../types';
import { User, School, Sparkles, CheckCircle2, X, GraduationCap, Smile } from 'lucide-react';
import { sounds } from '../utils/audio';

interface StudentLoginModalProps {
  isOpen: boolean;
  onClose?: () => void;
  onSave: (info: StudentInfo) => void;
  initialInfo?: StudentInfo | null;
}

const AVATAR_LIST = [
  { emoji: '🐱', label: 'Mèo Thông Thái' },
  { emoji: '🚀', label: 'Phi Hành Gia' },
  { emoji: '🦉', label: 'Cú Tri Thức' },
  { emoji: '🦊', label: 'Cáo Nhanh Trí' },
  { emoji: '🐬', label: 'Cá Heo Vui Vẻ' },
  { emoji: '🦁', label: 'Sư Tử Dũng Cảm' },
  { emoji: '👦', label: 'Bạn Nam' },
  { emoji: '👧', label: 'Bạn Nữ' },
  { emoji: '⭐', label: 'Ngôi Sao Sáng' },
  { emoji: '🏆', label: 'Nhà Vô Địch' },
];

export const StudentLoginModal: React.FC<StudentLoginModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialInfo,
}) => {
  const [fullName, setFullName] = useState(initialInfo?.fullName || '');
  const [grade, setGrade] = useState<6 | 7 | 8 | 9>(initialInfo?.grade || 7);
  const [className, setClassName] = useState(initialInfo?.className || '7A1');
  const [gender, setGender] = useState<Gender>(initialInfo?.gender || 'Nam');
  const [schoolName, setSchoolName] = useState(initialInfo?.schoolName || 'Trường THCS Chu Văn An');
  const [avatar, setAvatar] = useState(initialInfo?.avatar || '🐱');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (initialInfo) {
      setFullName(initialInfo.fullName);
      setGrade(initialInfo.grade);
      setClassName(initialInfo.className);
      setGender(initialInfo.gender);
      setSchoolName(initialInfo.schoolName || 'Trường THCS Chu Văn An');
      setAvatar(initialInfo.avatar || (initialInfo.gender === 'Nữ' ? '👧' : '👦'));
    }
  }, [initialInfo]);

  // Update default className when grade changes if not customized
  const handleGradeSelect = (g: 6 | 7 | 8 | 9) => {
    sounds.playSelect();
    setGrade(g);
    setClassName(`${g}A1`);
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setErrorMsg('Vui lòng nhập đầy đủ Họ và tên học sinh');
      return;
    }
    if (!className.trim()) {
      setErrorMsg('Vui lòng nhập tên Lớp (VD: 6A1, 7A2, 8B...)');
      return;
    }

    sounds.playVictory();

    const info: StudentInfo = {
      fullName: fullName.trim(),
      className: className.trim().toUpperCase(),
      grade,
      gender,
      schoolName: schoolName.trim() || 'Trường THCS',
      studentCode: initialInfo?.studentCode || `HS${grade}-${Math.floor(1000 + Math.random() * 9000)}`,
      avatar,
    };

    onSave(info);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fadeIn">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl border-4 border-indigo-100 overflow-hidden transform transition-all">
        
        {/* Colorful Header */}
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 text-white p-6 relative">
          {onClose && (
            <button
              onClick={() => {
                sounds.playSelect();
                onClose();
              }}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/20 hover:bg-white/30 text-white transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          )}

          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-3xl shadow-inner border border-white/30">
              {avatar}
            </div>
            <div>
              <span className="px-3 py-0.5 rounded-full text-xs font-black uppercase tracking-wider bg-yellow-300 text-slate-900 shadow-xs inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 fill-slate-900" />
                Học Sinh THCS
              </span>
              <h2 className="text-xl sm:text-2xl font-black mt-1 text-white drop-shadow-xs">
                {initialInfo ? 'Cập Nhật Hồ Sơ Học Sinh' : 'Thông Tin Học Sinh Làm Bài'}
              </h2>
            </div>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {errorMsg && (
            <div className="p-3.5 bg-rose-50 text-rose-700 text-xs font-bold rounded-2xl border border-rose-200 flex items-center gap-2">
              <span className="text-base">⚠️</span> {errorMsg}
            </div>
          )}

          {/* Avatar Selector */}
          <div>
            <label className="text-xs font-black uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
              <Smile className="w-4 h-4 text-purple-600" />
              Chọn linh vật / hình đại diện yêu thích:
            </label>
            <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1">
              {AVATAR_LIST.map((av) => (
                <button
                  key={av.emoji}
                  type="button"
                  onClick={() => {
                    sounds.playSelect();
                    setAvatar(av.emoji);
                  }}
                  className={`w-11 h-11 rounded-2xl text-2xl flex items-center justify-center flex-shrink-0 transition-all ${
                    avatar === av.emoji
                      ? 'bg-purple-100 ring-4 ring-purple-500 scale-110 shadow-md'
                      : 'bg-slate-100 hover:bg-slate-200'
                  }`}
                  title={av.label}
                >
                  {av.emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Full Name */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-1.5">
              Họ và tên học sinh <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <User className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Ví dụ: Nguyễn Văn An, Trần Mai Linh..."
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none transition-all placeholder:text-slate-400"
              />
            </div>
          </div>

          {/* Grade Selector (6, 7, 8, 9) */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-1.5">
              Khối lớp THCS <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-4 gap-2">
              {([6, 7, 8, 9] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => handleGradeSelect(g)}
                  className={`py-2.5 rounded-2xl font-black text-sm transition-all border-2 flex items-center justify-center gap-1 ${
                    grade === g
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-500/25 scale-[1.02]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>Khối {g}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Class Name & Gender Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Class */}
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-1.5">
                Tên Lớp <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                placeholder="VD: 6A1, 7A2, 8B..."
                className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-2xl text-sm font-black text-indigo-700 focus:border-indigo-500 focus:bg-white focus:outline-none uppercase"
              />
            </div>

            {/* Gender */}
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-1.5">
                Giới tính <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    sounds.playSelect();
                    setGender('Nam');
                  }}
                  className={`py-2.5 px-3 rounded-2xl text-xs font-black transition-all border-2 flex items-center justify-center gap-1.5 ${
                    gender === 'Nam'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span>👦</span>
                  <span>Nam</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playSelect();
                    setGender('Nữ');
                  }}
                  className={`py-2.5 px-3 rounded-2xl text-xs font-black transition-all border-2 flex items-center justify-center gap-1.5 ${
                    gender === 'Nữ'
                      ? 'bg-pink-600 text-white border-pink-600 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span>👧</span>
                  <span>Nữ</span>
                </button>
              </div>
            </div>
          </div>

          {/* School Name */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-1.5">
              Trường học
            </label>
            <div className="relative">
              <School className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                placeholder="Trường THCS..."
                className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-2xl text-xs font-bold text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-4 px-6 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white font-black text-base rounded-2xl shadow-lg shadow-teal-500/25 transition-all transform active:scale-98 flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>{initialInfo ? 'Lưu Thông Tin Học Sinh' : 'Xác Nhận & Sẵn Sàng Làm Bài'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
