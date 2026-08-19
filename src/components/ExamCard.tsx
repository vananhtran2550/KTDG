import React from 'react';
import { Exam } from '../types';
import { Clock, HelpCircle, ArrowRight, BookOpen, Layers, Sparkles, Calculator, FlaskConical, Globe, MessageSquareQuote, Laptop } from 'lucide-react';
import { sounds } from '../utils/audio';

interface ExamCardProps {
  exam: Exam;
  onStart: (exam: Exam) => void;
}

export const ExamCard: React.FC<ExamCardProps> = ({ exam, onStart }) => {
  const getSubjectVisuals = (subj: string) => {
    switch (subj) {
      case 'Toán học':
        return {
          gradient: 'from-blue-600 via-indigo-600 to-purple-600',
          badgeBg: 'bg-indigo-500/30 text-white border-indigo-200/40',
          icon: <Calculator className="w-4 h-4 text-amber-300" />,
          accentBorder: 'hover:border-indigo-400 group-hover:shadow-indigo-500/20',
          btnGradient: 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700',
        };
      case 'Khoa học Tự nhiên':
        return {
          gradient: 'from-teal-600 via-emerald-600 to-green-600',
          badgeBg: 'bg-emerald-500/30 text-white border-emerald-200/40',
          icon: <FlaskConical className="w-4 h-4 text-emerald-200" />,
          accentBorder: 'hover:border-emerald-400 group-hover:shadow-emerald-500/20',
          btnGradient: 'bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700',
        };
      case 'Lịch sử & Địa lí':
        return {
          gradient: 'from-amber-600 via-orange-600 to-red-500',
          badgeBg: 'bg-orange-500/30 text-white border-orange-200/40',
          icon: <Globe className="w-4 h-4 text-amber-200" />,
          accentBorder: 'hover:border-orange-400 group-hover:shadow-orange-500/20',
          btnGradient: 'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700',
        };
      case 'Tiếng Anh':
        return {
          gradient: 'from-rose-600 via-pink-600 to-purple-600',
          badgeBg: 'bg-pink-500/30 text-white border-pink-200/40',
          icon: <MessageSquareQuote className="w-4 h-4 text-rose-200" />,
          accentBorder: 'hover:border-pink-400 group-hover:shadow-pink-500/20',
          btnGradient: 'bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700',
        };
      case 'Tin học':
        return {
          gradient: 'from-cyan-600 via-sky-600 to-blue-600',
          badgeBg: 'bg-sky-500/30 text-white border-sky-200/40',
          icon: <Laptop className="w-4 h-4 text-sky-200" />,
          accentBorder: 'hover:border-sky-400 group-hover:shadow-sky-500/20',
          btnGradient: 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700',
        };
      default:
        return {
          gradient: 'from-indigo-600 to-slate-800',
          badgeBg: 'bg-white/20 text-white border-white/30',
          icon: <BookOpen className="w-4 h-4 text-white" />,
          accentBorder: 'hover:border-indigo-400 group-hover:shadow-indigo-500/20',
          btnGradient: 'bg-gradient-to-r from-indigo-600 to-slate-800 hover:from-indigo-700 hover:to-slate-900',
        };
    }
  };

  const visuals = getSubjectVisuals(exam.subject);

  return (
    <div className={`bg-white rounded-3xl border-2 border-slate-200/90 shadow-sm hover:shadow-2xl ${visuals.accentBorder} transition-all duration-300 flex flex-col justify-between overflow-hidden group transform hover:-translate-y-1`}>
      <div>
        {/* Top vibrant gradient banner */}
        <div className={`p-5 bg-gradient-to-r ${visuals.gradient} relative text-white`}>
          <div className="flex items-center justify-between gap-2">
            <span className={`px-3 py-1 backdrop-blur-md rounded-xl text-xs font-black uppercase tracking-wider border shadow-xs flex items-center gap-1.5 ${visuals.badgeBg}`}>
              {visuals.icon}
              <span>Khối {exam.grade}</span>
            </span>
            <span className="text-xs font-mono font-black bg-black/20 backdrop-blur-xs px-2.5 py-0.5 rounded-lg border border-white/20">
              {exam.code ? exam.code : 'ĐỀ THI'}
            </span>
          </div>

          <h3 className="text-lg font-black text-white mt-3.5 leading-snug drop-shadow-sm min-h-[50px] flex items-center">
            {exam.title}
          </h3>

          <p className="text-xs text-white/90 font-bold mt-1 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
            <span>Môn: {exam.subject}</span>
          </p>
        </div>

        {/* Card Body */}
        <div className="p-5 space-y-4">
          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed font-semibold">
            {exam.description}
          </p>

          {/* 4 Games Badge pills with bright cheerful colors */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Layers className="w-3 h-3 text-indigo-500" /> Cấu trúc 4 trò chơi:
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              <span className="px-2.5 py-1 rounded-xl bg-indigo-50 text-indigo-700 text-[11px] font-extrabold border border-indigo-200/70 flex items-center gap-1">
                <span>🎯</span> Trắc nghiệm
              </span>
              <span className="px-2.5 py-1 rounded-xl bg-teal-50 text-teal-700 text-[11px] font-extrabold border border-teal-200/70 flex items-center gap-1">
                <span>⚖️</span> Đúng / Sai
              </span>
              <span className="px-2.5 py-1 rounded-xl bg-purple-50 text-purple-700 text-[11px] font-extrabold border border-purple-200/70 flex items-center gap-1">
                <span>🧩</span> Kéo thả nối
              </span>
              <span className="px-2.5 py-1 rounded-xl bg-amber-50 text-amber-800 text-[11px] font-extrabold border border-amber-200/70 flex items-center gap-1">
                <span>✏️</span> Điền khuyết
              </span>
            </div>
          </div>

          {/* Meta metrics */}
          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 text-xs text-slate-600 font-black">
            <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
              <Clock className="w-4 h-4 text-indigo-600" />
              <span>{exam.durationMinutes} phút</span>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
              <HelpCircle className="w-4 h-4 text-teal-600" />
              <span>{exam.questions.length} câu hỏi</span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="p-5 pt-0">
        <button
          type="button"
          onClick={() => {
            sounds.playSelect();
            onStart(exam);
          }}
          className={`w-full py-3.5 px-4 ${visuals.btnGradient} text-white font-black text-sm rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 transform active:scale-98`}
        >
          <span>Vào Làm Bài Ngay</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );
};
