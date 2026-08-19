import React from 'react';
import { MultipleChoiceQuestion as MCQType } from '../../types';
import { sounds } from '../../utils/audio';
import { CheckCircle2, Circle, HelpCircle } from 'lucide-react';

interface MultipleChoiceQuestionProps {
  question: MCQType;
  questionNumber: number;
  userAnswer?: string;
  onChangeAnswer: (optionId: string) => void;
  isReviewMode?: boolean;
}

export const MultipleChoiceQuestion: React.FC<MultipleChoiceQuestionProps> = ({
  question,
  questionNumber,
  userAnswer,
  onChangeAnswer,
  isReviewMode = false,
}) => {
  const handleSelect = (optionId: string) => {
    if (isReviewMode) return;
    sounds.playSelect();
    onChangeAnswer(optionId);
  };

  return (
    <div className="space-y-4">
      {/* Game badge & question text */}
      <div className="flex items-start gap-3">
        <span className="flex-shrink-0 px-3 py-1 bg-indigo-100 text-indigo-800 text-xs font-black uppercase rounded-lg border border-indigo-200">
          Câu {questionNumber} • {question.points} điểm
        </span>
        <div className="text-slate-800 font-semibold text-lg leading-relaxed">
          {question.questionText}
        </div>
      </div>

      {/* Optional image */}
      {question.imageUrl && (
        <div className="my-3 rounded-2xl overflow-hidden max-w-lg border border-slate-200 shadow-xs">
          <img src={question.imageUrl} alt="Hình ảnh câu hỏi" className="w-full h-auto object-cover" />
        </div>
      )}

      {/* Options List */}
      <div className="grid grid-cols-1 gap-3 pt-2">
        {question.options.map((opt, idx) => {
          const isSelected = userAnswer === opt.id;
          const isCorrect = opt.id === question.correctAnswerId;

          let cardStyle = 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50/70 text-slate-700';
          let badgeStyle = 'bg-slate-100 text-slate-700 border-slate-300';

          if (isReviewMode) {
            if (isCorrect) {
              cardStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-bold ring-2 ring-emerald-400';
              badgeStyle = 'bg-emerald-600 text-white border-emerald-600';
            } else if (isSelected && !isCorrect) {
              cardStyle = 'border-rose-400 bg-rose-50 text-rose-950 font-medium ring-2 ring-rose-300 line-through';
              badgeStyle = 'bg-rose-600 text-white border-rose-600';
            } else {
              cardStyle = 'border-slate-200 bg-slate-50 opacity-60 text-slate-500';
            }
          } else if (isSelected) {
            cardStyle = 'border-indigo-600 bg-indigo-50/80 text-indigo-950 font-bold shadow-md shadow-indigo-500/10 ring-2 ring-indigo-500';
            badgeStyle = 'bg-indigo-600 text-white border-indigo-600';
          }

          const letter = String.fromCharCode(65 + idx);

          return (
            <button
              key={opt.id}
              type="button"
              disabled={isReviewMode}
              onClick={() => handleSelect(opt.id)}
              className={`w-full p-4 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-3 ${cardStyle} ${
                !isReviewMode ? 'cursor-pointer transform active:scale-[0.99]' : 'cursor-default'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <span className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-sm border ${badgeStyle}`}>
                  {letter}
                </span>
                <span className="text-base">{opt.text}</span>
              </div>

              <div className="flex-shrink-0">
                {isReviewMode ? (
                  isCorrect ? (
                    <span className="text-xs px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> Đáp án đúng
                    </span>
                  ) : isSelected ? (
                    <span className="text-xs px-2 py-0.5 rounded-lg bg-rose-600 text-white font-bold">
                      Đã chọn sai
                    </span>
                  ) : null
                ) : isSelected ? (
                  <CheckCircle2 className="w-6 h-6 text-indigo-600" />
                ) : (
                  <Circle className="w-6 h-6 text-slate-300 group-hover:text-slate-400" />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Review Explanation */}
      {isReviewMode && question.explanation && (
        <div className="mt-4 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
          <div className="font-bold flex items-center gap-2 mb-1 text-amber-800">
            <HelpCircle className="w-4 h-4" />
            Giải thích chi tiết:
          </div>
          <p>{question.explanation}</p>
        </div>
      )}
    </div>
  );
};
