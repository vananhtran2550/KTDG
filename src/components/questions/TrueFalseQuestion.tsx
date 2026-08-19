import React from 'react';
import { TrueFalseQuestion as TFType } from '../../types';
import { sounds } from '../../utils/audio';
import { Check, X, HelpCircle, CheckCircle2, XCircle } from 'lucide-react';

interface TrueFalseQuestionProps {
  question: TFType;
  questionNumber: number;
  userAnswer?: Record<string, boolean | null>;
  onChangeAnswer: (answers: Record<string, boolean | null>) => void;
  isReviewMode?: boolean;
}

export const TrueFalseQuestion: React.FC<TrueFalseQuestionProps> = ({
  question,
  questionNumber,
  userAnswer = {},
  onChangeAnswer,
  isReviewMode = false,
}) => {
  const handleToggle = (statementId: string, value: boolean) => {
    if (isReviewMode) return;
    sounds.playSelect();
    const updated = { ...userAnswer, [statementId]: value };
    onChangeAnswer(updated);
  };

  return (
    <div className="space-y-4">
      {/* Game badge & question text */}
      <div className="flex items-start gap-3">
        <span className="flex-shrink-0 px-3 py-1 bg-teal-100 text-teal-800 text-xs font-black uppercase rounded-lg border border-teal-200">
          Câu {questionNumber} • {question.points} điểm
        </span>
        <div>
          <div className="text-slate-800 font-semibold text-lg leading-relaxed">
            {question.questionText}
          </div>
          <p className="text-xs text-teal-700 mt-1 font-medium italic">
            * Hãy chọn <strong>Đúng</strong> hoặc <strong>Sai</strong> cho từng ý khẳng định bên dưới:
          </p>
        </div>
      </div>

      {/* Statements List */}
      <div className="space-y-3 pt-2">
        {question.statements.map((st, index) => {
          const userVal = userAnswer[st.id];
          const isCorrectDecision = userVal === st.isCorrect;

          return (
            <div
              key={st.id}
              className={`p-4 rounded-2xl border-2 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                isReviewMode
                  ? isCorrectDecision
                    ? 'border-emerald-300 bg-emerald-50/70'
                    : 'border-rose-300 bg-rose-50/70'
                  : userVal !== undefined && userVal !== null
                  ? 'border-indigo-200 bg-slate-50/80 shadow-xs'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              {/* Statement Text */}
              <div className="flex items-start gap-3 flex-1">
                <span className="w-7 h-7 rounded-xl bg-teal-600 text-white font-bold text-sm flex items-center justify-center flex-shrink-0 shadow-xs">
                  {String.fromCharCode(97 + index)}
                </span>
                <span className="text-slate-800 font-medium text-base pt-0.5 leading-snug">
                  {st.statement.replace(/^[a-d]\)\s*/, '')}
                </span>
              </div>

              {/* Action Buttons: Đúng / Sai */}
              <div className="flex items-center gap-2 flex-shrink-0 self-end md:self-center">
                {/* Button: ĐÚNG */}
                <button
                  type="button"
                  disabled={isReviewMode}
                  onClick={() => handleToggle(st.id, true)}
                  className={`px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-1.5 transition-all ${
                    userVal === true
                      ? isReviewMode
                        ? st.isCorrect
                          ? 'bg-emerald-600 text-white ring-2 ring-emerald-400'
                          : 'bg-rose-600 text-white ring-2 ring-rose-300'
                        : 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30 ring-2 ring-emerald-400 scale-102'
                      : 'bg-slate-100 text-slate-700 hover:bg-emerald-100 hover:text-emerald-800 border border-slate-200'
                  } ${!isReviewMode ? 'cursor-pointer active:scale-95' : 'cursor-default'}`}
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>Đúng</span>
                </button>

                {/* Button: SAI */}
                <button
                  type="button"
                  disabled={isReviewMode}
                  onClick={() => handleToggle(st.id, false)}
                  className={`px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-1.5 transition-all ${
                    userVal === false
                      ? isReviewMode
                        ? !st.isCorrect
                          ? 'bg-emerald-600 text-white ring-2 ring-emerald-400'
                          : 'bg-rose-600 text-white ring-2 ring-rose-300'
                        : 'bg-rose-600 text-white shadow-md shadow-rose-600/30 ring-2 ring-rose-400 scale-102'
                      : 'bg-slate-100 text-slate-700 hover:bg-rose-100 hover:text-rose-800 border border-slate-200'
                  } ${!isReviewMode ? 'cursor-pointer active:scale-95' : 'cursor-default'}`}
                >
                  <X className="w-4 h-4 stroke-[3]" />
                  <span>Sai</span>
                </button>

                {/* Review status icon */}
                {isReviewMode && (
                  <div className="ml-2">
                    {isCorrectDecision ? (
                      <span className="flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-1 rounded-lg">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        Chính xác
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs font-bold text-rose-700 bg-rose-100 px-2 py-1 rounded-lg">
                        <XCircle className="w-4 h-4 text-rose-600" />
                        Đáp án đúng là: {st.isCorrect ? 'ĐÚNG' : 'SAI'}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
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
