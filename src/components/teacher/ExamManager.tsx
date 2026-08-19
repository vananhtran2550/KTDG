import React, { useState } from 'react';
import { Exam, Question, Subject } from '../../types';
import { 
  Plus, 
  Trash2, 
  Save, 
  Sparkles, 
  HelpCircle, 
  Layers, 
  Clock, 
  BookOpen, 
  CheckCircle2,
  X
} from 'lucide-react';
import { sounds } from '../../utils/audio';

interface ExamManagerProps {
  exams: Exam[];
  onSaveExam: (exam: Exam) => void;
  onDeleteExam: (examId: string) => void;
}

export const ExamManager: React.FC<ExamManagerProps> = ({
  exams,
  onSaveExam,
  onDeleteExam,
}) => {
  const [isCreating, setIsCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<Subject>('Khoa học Tự nhiên');
  const [grade, setGrade] = useState<6 | 7 | 8 | 9>(7);
  const [durationMinutes, setDurationMinutes] = useState(15);
  const [description, setDescription] = useState('');
  const [code, setCode] = useState('');
  const [questions, setQuestions] = useState<Question[]>([]);

  const handleStartCreate = () => {
    sounds.playSelect();
    setTitle('');
    setDescription('');
    setCode(`THCS${grade}-${Math.floor(100 + Math.random() * 900)}`);
    // Seed initial 4 question templates for convenience!
    setQuestions([
      {
        id: `q-mcq-${Date.now()}`,
        type: 'multiple_choice',
        gameTitle: 'Trò 1: Thử Tài Trắc Nghiệm',
        questionText: 'Nội dung câu hỏi trắc nghiệm nhiều lựa chọn...',
        points: 2.5,
        options: [
          { id: 'opt_1', text: 'A. Lựa chọn thứ nhất' },
          { id: 'opt_2', text: 'B. Lựa chọn thứ hai (Đáp án đúng)' },
          { id: 'opt_3', text: 'C. Lựa chọn thứ ba' },
          { id: 'opt_4', text: 'D. Lựa chọn thứ tư' },
        ],
        correctAnswerId: 'opt_2',
        explanation: 'Giải thích vì sao B là đáp án chính xác...',
      },
      {
        id: `q-tf-${Date.now() + 1}`,
        type: 'true_false',
        gameTitle: 'Trò 2: Phán Đoán Đúng - Sai',
        questionText: 'Hãy chọn Đúng hoặc Sai cho các mệnh đề sau:',
        points: 2.5,
        statements: [
          { id: 'st_1', statement: 'a) Mệnh đề khẳng định thứ nhất', isCorrect: true },
          { id: 'st_2', statement: 'b) Mệnh đề khẳng định thứ hai', isCorrect: false },
          { id: 'st_3', statement: 'c) Mệnh đề khẳng định thứ ba', isCorrect: true },
          { id: 'st_4', statement: 'd) Mệnh đề khẳng định thứ tư', isCorrect: false },
        ],
        explanation: 'Căn cứ vào bài học...',
      },
      {
        id: `q-dd-${Date.now() + 2}`,
        type: 'drag_drop',
        subtype: 'matching',
        gameTitle: 'Trò 3: Kéo Thả Ghép Nối',
        questionText: 'Kéo thả để ghép nối Cột A với Cột B tương ứng:',
        points: 2.5,
        pairs: [
          { id: 'p_1', left: 'Khái niệm A', right: 'Định nghĩa hoặc Đơn vị A' },
          { id: 'p_2', left: 'Khái niệm B', right: 'Định nghĩa hoặc Đơn vị B' },
          { id: 'p_3', left: 'Khái niệm C', right: 'Định nghĩa hoặc Đơn vị C' },
        ],
        explanation: 'Khái niệm tương ứng...',
      },
      {
        id: `q-fb-${Date.now() + 3}`,
        type: 'fill_blank',
        gameTitle: 'Trò 4: Thử Tài Điền Khuyết',
        questionText: 'Điền từ khóa thích hợp vào ô trống:',
        points: 2.5,
        templateText: 'Trong tự nhiên, hiện tượng [1] xảy ra phổ biến và tạo ra nguồn năng lượng [2].',
        wordBank: ['quang hợp', 'tái tạo', 'hóa thạch', 'ô nhiễm'],
        blanks: [
          { id: 'b_1', blankIndex: 1, acceptableAnswers: ['quang hợp', 'quang hop'], hint: 'Quá trình của cây xanh' },
          { id: 'b_2', blankIndex: 2, acceptableAnswers: ['tái tạo', 'tai tao'], hint: 'Nguồn năng lượng sạch' },
        ],
        explanation: 'Cây xanh quang hợp tạo ra năng lượng...',
      },
    ]);
    setIsCreating(true);
  };

  const handleSave = () => {
    if (!title.trim()) {
      alert('Vui lòng nhập Tên bài kiểm tra!');
      return;
    }
    if (questions.length === 0) {
      alert('Vui lòng thêm ít nhất một câu hỏi!');
      return;
    }

    const newExam: Exam = {
      id: `custom-exam-${Date.now()}`,
      title: title.trim(),
      subject,
      grade,
      durationMinutes,
      description: description.trim() || 'Bộ đề kiểm tra đánh giá tương tác 4 trò chơi.',
      totalScore: 10,
      passingScore: 5,
      questions,
      createdAt: new Date().toISOString(),
      authorName: 'Giáo Viên Soạn Thảo',
      isPublished: true,
      code: code.trim() || `THCS-${Math.floor(1000 + Math.random() * 9000)}`,
    };

    sounds.playSelect();
    onSaveExam(newExam);
    setIsCreating(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        <div>
          <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            Ngân Hàng Đề & Soạn Thảo Bộ Đề Thi
          </h3>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Quản lý đề thi hiện có hoặc tạo bài kiểm tra tích hợp trọn vẹn 4 trò chơi
          </p>
        </div>

        {!isCreating && (
          <button
            type="button"
            onClick={handleStartCreate}
            className="px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-2xl shadow-md shadow-indigo-600/30 transition-all flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Tạo Đề Kiểm Tra Mới</span>
          </button>
        )}
      </div>

      {/* Create / Edit Form */}
      {isCreating ? (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border-2 border-indigo-200 shadow-lg space-y-6 animate-fadeIn">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <h4 className="text-lg font-black text-indigo-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              Soạn Thảo Bộ Đề 4 Trò Chơi Mới
            </h4>
            <button
              onClick={() => setIsCreating(false)}
              className="p-2 text-slate-400 hover:text-slate-600 rounded-full"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Exam basic info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Tên bài kiểm tra <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ví dụ: Kiểm tra 15 phút: Định luật Ohm & Đoạn mạch nối tiếp..."
                className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-2xl focus:border-indigo-600 focus:outline-none font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Môn học <span className="text-red-500">*</span>
              </label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value as Subject)}
                className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-2xl focus:border-indigo-600 focus:outline-none font-bold"
              >
                <option value="Khoa học Tự nhiên">Khoa học Tự nhiên</option>
                <option value="Toán học">Toán học</option>
                <option value="Lịch sử & Địa lí">Lịch sử & Địa lí</option>
                <option value="Tiếng Anh">Tiếng Anh</option>
                <option value="Ngữ văn">Ngữ văn</option>
                <option value="Tin học">Tin học</option>
                <option value="GDCD">GDCD</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Khối lớp
              </label>
              <div className="grid grid-cols-4 gap-1 bg-slate-100 p-1 rounded-xl">
                {([6, 7, 8, 9] as const).map(g => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGrade(g)}
                    className={`py-1.5 text-xs font-bold rounded-lg ${
                      grade === g ? 'bg-indigo-600 text-white' : 'text-slate-600'
                    }`}
                  >
                    Khối {g}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Thời gian làm bài (Phút)
              </label>
              <input
                type="number"
                min={5}
                max={90}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(parseInt(e.target.value) || 15)}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-2xl font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Mã phòng thi / Mã đề
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="THCS7-01"
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-2xl font-bold"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Mô tả ngắn & Yêu cầu cần đạt
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ghi chú kiến thức trọng tâm, mục tiêu đánh giá..."
              className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:border-indigo-600"
            />
          </div>

          {/* Questions summary preview */}
          <div className="space-y-3 pt-2">
            <h5 className="font-bold text-slate-800 text-sm flex items-center justify-between">
              <span>Danh sách câu hỏi trong đề ({questions.length} câu - Đầy đủ 4 Trò):</span>
            </h5>

            <div className="space-y-3">
              {questions.map((q, idx) => (
                <div key={q.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black px-2.5 py-1 rounded-lg bg-indigo-100 text-indigo-800 uppercase">
                      Câu {idx + 1}: {q.gameTitle} ({q.points}đ)
                    </span>
                    <span className="text-xs text-slate-400 font-mono">Dạng: {q.type}</span>
                  </div>
                  <p className="text-sm font-semibold text-slate-800">{q.questionText}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Form Action footer */}
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsCreating(false)}
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm rounded-2xl transition-all"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-2xl shadow-md shadow-emerald-600/30 flex items-center gap-2 transition-all"
            >
              <Save className="w-4 h-4" />
              <span>Lưu & Phát Hành Đề Thi</span>
            </button>
          </div>
        </div>
      ) : null}

      {/* Existing Exams Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {exams.map((exam) => (
          <div key={exam.id} className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-indigo-100 text-indigo-800">
                  Khối {exam.grade} • {exam.subject}
                </span>
                <span className="text-xs font-mono font-bold text-slate-400">
                  {exam.code || 'CODE'}
                </span>
              </div>

              <h4 className="text-base font-black text-slate-900 mt-2 line-clamp-2">
                {exam.title}
              </h4>
              <p className="text-xs text-slate-500 line-clamp-2 mt-1">
                {exam.description}
              </p>

              <div className="mt-3 flex items-center gap-3 text-xs text-slate-500 font-semibold">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-indigo-500" /> {exam.durationMinutes} phút
                </span>
                <span className="flex items-center gap-1">
                  <HelpCircle className="w-3.5 h-3.5 text-teal-500" /> {exam.questions.length} câu hỏi
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Đã kích hoạt
              </span>

              {exam.id.startsWith('custom-') && (
                <button
                  type="button"
                  onClick={() => {
                    if (confirm(`Bạn có chắc muốn xóa đề thi "${exam.title}"?`)) {
                      onDeleteExam(exam.id);
                    }
                  }}
                  className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                  title="Xóa đề thi tự tạo"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
