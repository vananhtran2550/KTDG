import React from 'react';
import { ExamSubmission } from '../../types';
import { 
  Users, 
  Award, 
  TrendingUp, 
  CheckCircle2, 
  Layers, 
  Sparkles,
  BarChart3
} from 'lucide-react';

interface ScoreAnalyticsProps {
  submissions: ExamSubmission[];
}

export const ScoreAnalytics: React.FC<ScoreAnalyticsProps> = ({ submissions }) => {
  if (!submissions || submissions.length === 0) {
    return (
      <div className="bg-white p-8 rounded-3xl text-center border border-slate-200 text-slate-500">
        Chưa có dữ liệu bài nộp nào để thống kê.
      </div>
    );
  }

  // 1. Overall stats
  const totalCount = submissions.length;
  const totalScoreSum = submissions.reduce((sum, s) => sum + s.totalScore, 0);
  const avgScore = Math.round((totalScoreSum / totalCount) * 10) / 10;
  const passCount = submissions.filter(s => s.totalScore >= 5.0).length;
  const passRate = Math.round((passCount / totalCount) * 100);

  // 2. Score Distribution
  const dist = {
    xuatSac: submissions.filter(s => s.totalScore >= 9.0).length,
    gioi: submissions.filter(s => s.totalScore >= 8.0 && s.totalScore < 9.0).length,
    kha: submissions.filter(s => s.totalScore >= 6.5 && s.totalScore < 8.0).length,
    trungBinh: submissions.filter(s => s.totalScore >= 5.0 && s.totalScore < 6.5).length,
    yeu: submissions.filter(s => s.totalScore < 5.0).length,
  };

  // 3. 4-Game Format Averages
  const gameStats = [
    { type: 'multiple_choice', title: 'Trò 1: Trắc Nghiệm', color: 'bg-indigo-600' },
    { type: 'true_false', title: 'Trò 2: Đúng / Sai', color: 'bg-teal-600' },
    { type: 'drag_drop', title: 'Trò 3: Kéo Thả Ghép Nối', color: 'bg-purple-600' },
    { type: 'fill_blank', title: 'Trò 4: Điền Khuyết', color: 'bg-amber-500' },
  ].map(g => {
    let sumPct = 0;
    let count = 0;
    submissions.forEach(s => {
      const gs = (s.gameFormatScores as any)[g.type];
      if (gs && gs.maxScore > 0) {
        sumPct += gs.percentage;
        count++;
      }
    });
    return {
      ...g,
      avgPct: count > 0 ? Math.round(sumPct / count) : 0,
      count,
    };
  });

  // 4. Class comparison
  const classMap: Record<string, { total: number; sum: number; names: string[] }> = {};
  submissions.forEach(s => {
    const cls = s.student.className || 'Khác';
    if (!classMap[cls]) classMap[cls] = { total: 0, sum: 0, names: [] };
    classMap[cls].total += 1;
    classMap[cls].sum += s.totalScore;
  });

  const classRanking = Object.entries(classMap)
    .map(([className, data]) => ({
      className,
      totalStudents: data.total,
      avg: Math.round((data.sum / data.total) * 10) / 10,
    }))
    .sort((a, b) => b.avg - a.avg);

  return (
    <div className="space-y-6">
      
      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tổng Bài Đã Nộp</p>
            <h4 className="text-2xl font-black text-slate-800">{totalCount}</h4>
            <p className="text-[11px] text-indigo-600 font-semibold mt-0.5">Từ tất cả các khối lớp</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Điểm Trung Bình (ĐTB)</p>
            <h4 className="text-2xl font-black text-slate-800">{avgScore} <span className="text-sm font-normal text-slate-400">/ 10</span></h4>
            <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">Toàn trường / tất cả lớp</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center flex-shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tỉ Lệ Đạt (≥ 5.0)</p>
            <h4 className="text-2xl font-black text-slate-800">{passRate}%</h4>
            <p className="text-[11px] text-teal-600 font-semibold mt-0.5">{passCount} / {totalCount} học sinh</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Xuất Sắc & Giỏi (≥ 8.0)</p>
            <h4 className="text-2xl font-black text-slate-800">{dist.xuatSac + dist.gioi}</h4>
            <p className="text-[11px] text-amber-600 font-semibold mt-0.5">{Math.round(((dist.xuatSac + dist.gioi) / totalCount) * 100)}% tổng số học sinh</p>
          </div>
        </div>
      </div>

      {/* Charts & Breakdown Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Score Spectrum Distribution */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="font-black text-slate-800 text-base flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-indigo-600" />
              Phổ Điểm Toàn Diện (Thang 10)
            </h3>
            <span className="text-xs font-bold text-slate-400">5 mức phân loại</span>
          </div>

          <div className="space-y-3 pt-2">
            {[
              { label: 'Xuất sắc (9.0 - 10.0)', count: dist.xuatSac, color: 'bg-amber-500', barBg: 'bg-amber-100' },
              { label: 'Giỏi (8.0 - 8.9)', count: dist.gioi, color: 'bg-emerald-600', barBg: 'bg-emerald-100' },
              { label: 'Khá (6.5 - 7.9)', count: dist.kha, color: 'bg-blue-600', barBg: 'bg-blue-100' },
              { label: 'Trung bình (5.0 - 6.4)', count: dist.trungBinh, color: 'bg-slate-500', barBg: 'bg-slate-100' },
              { label: 'Cần cố gắng (< 5.0)', count: dist.yeu, color: 'bg-rose-500', barBg: 'bg-rose-100' },
            ].map((item, idx) => {
              const pct = totalCount > 0 ? Math.round((item.count / totalCount) * 100) : 0;
              return (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-700">{item.label}</span>
                    <span className="text-slate-900">{item.count} HS ({pct}%)</span>
                  </div>
                  <div className={`w-full h-3 rounded-full overflow-hidden ${item.barBg}`}>
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 4 Games Effectiveness Analysis */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="font-black text-slate-800 text-base flex items-center gap-2">
              <Layers className="w-5 h-5 text-purple-600" />
              Đánh Giá Tỉ Lệ Đạt Theo 4 Dạng Trò Chơi
            </h3>
            <span className="text-xs font-bold text-slate-400">Độ chuẩn xác</span>
          </div>

          <div className="space-y-4 pt-2">
            {gameStats.map((g, idx) => (
              <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">{g.title}</span>
                  <span className="text-xs font-black text-indigo-700">{g.avgPct}% đúng</span>
                </div>
                <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${g.color}`}
                    style={{ width: `${g.avgPct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Class Comparison Table */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="font-black text-slate-800 text-base flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            Bảng Xếp Hạng Điểm Trung Bình Theo Lớp
          </h3>
          <span className="text-xs font-bold text-slate-400">{classRanking.length} lớp tham gia</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {classRanking.map((c, idx) => (
            <div
              key={c.className}
              className={`p-4 rounded-2xl border text-center transition-all ${
                idx === 0
                  ? 'bg-amber-50/80 border-amber-300 ring-2 ring-amber-400/40 shadow-xs'
                  : 'bg-slate-50/60 border-slate-200'
              }`}
            >
              <div className="text-xs font-bold text-slate-400">
                {idx === 0 ? '🏆 Hạng 1' : `#${idx + 1}`}
              </div>
              <h5 className="text-lg font-black text-slate-900 mt-0.5">
                Lớp {c.className}
              </h5>
              <div className="text-xl font-black text-indigo-600 mt-1">
                {c.avg} <span className="text-xs font-normal text-slate-400">ĐTB</span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                {c.totalStudents} học sinh
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
