import React, { useState } from 'react';
import { FillBlankQuestion as FBType } from '../../types';
import { sounds } from '../../utils/audio';
import { HelpCircle, CheckCircle2, XCircle, Sparkles } from 'lucide-react';

interface FillBlankQuestionProps {
  question: FBType;
  questionNumber: number;
  userAnswer?: Record<string, string>; // blank.id -> text entered
  onChangeAnswer: (answers: Record<string, string>) => void;
  isReviewMode?: boolean;
}

export const FillBlankQuestion: React.FC<FillBlankQuestionProps> = ({
  question,
  questionNumber,
  userAnswer = {},
  onChangeAnswer,
  isReviewMode = false,
}) => {
  const [activeBlankId, setActiveBlankId] = useState<string | null>(question.blanks[0]?.id || null);

  const handleInputChange = (blankId: string, value: string) => {
    if (isReviewMode) return;
    const updated = { ...userAnswer, [blankId]: value };
    onChangeAnswer(updated);
  };

  const handleWordBankClick = (word: string) => {
    if (isReviewMode) return;
    sounds.playSelect();

    // If activeBlankId is set, fill that one; otherwise find the first empty blank
    let targetBlankId = activeBlankId;
    if (!targetBlankId) {
      const firstEmpty = question.blanks.find(b => !userAnswer[b.id]);
      if (firstEmpty) targetBlankId = firstEmpty.id;
      else targetBlankId = question.blanks[0]?.id;
    }

    if (targetBlankId) {
      const updated = { ...userAnswer, [targetBlankId]: word };
      onChangeAnswer(updated);

      // Auto advance to next blank if available
      const currentIdx = question.blanks.findIndex(b => b.id === targetBlankId);
      if (currentIdx >= 0 && currentIdx < question.blanks.length - 1) {
        setActiveBlankId(question.blanks[currentIdx + 1].id);
      }
    }
  };

  // Render paragraph by splitting with regex matching [1], [2], etc.
  const renderInteractiveText = () => {
    const parts = question.templateText.split(/(\[\d+\])/g);

    return (
      <div className="leading-loose text-lg font-medium text-slate-800 bg-slate-50/80 p-6 rounded-3xl border border-slate-200 shadow-inner">
        {parts.map((part, index) => {
          const match = part.match(/\[(\d+)\]/);
          if (match) {
            const blankIndex = parseInt(match[1], 10);
            const blankObj = question.blanks.find(b => b.blankIndex === blankIndex);
            if (!blankObj) return <span key={index}>{part}</span>;

            const userText = userAnswer[blankObj.id] || '';
            const isMatched = isReviewMode && blankObj.acceptableAnswers.some(
              ans => ans.trim().toLowerCase() === userText.trim().toLowerCase()
            );
            const isWrong = isReviewMode && !isMatched;

            let inputBorder = 'border-slate-300 focus:border-amber-500 focus:bg-amber-50/30';
            if (activeBlankId === blankObj.id && !isReviewMode) {
              inputBorder = 'border-amber-500 bg-amber-50/50 ring-2 ring-amber-400/40 shadow-xs';
            }
            if (isReviewMode) {
              if (isMatched) inputBorder = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-bold';
              else inputBorder = 'border-rose-400 bg-rose-50 text-rose-950 font-bold';
            }

            return (
              <span key={index} className="inline-flex items-center mx-1.5 align-middle relative group">
                <span className="text-xs font-black text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded-l-lg border-y border-l border-amber-300">
                  {blankIndex}
                </span>
                <input
                  type="text"
                  disabled={isReviewMode}
                  value={userText}
                  onFocus={() => setActiveBlankId(blankObj.id)}
                  onChange={(e) => handleInputChange(blankObj.id, e.target.value)}
                  placeholder={blankObj.hint ? `(${blankObj.hint})` : `[ô ${blankIndex}]`}
                  className={`min-w-[130px] max-w-[200px] px-3 py-1 text-base font-bold rounded-r-xl border-2 transition-all text-center focus:outline-none ${inputBorder}`}
                />

                {/* Review badge popup */}
                {isReviewMode && (
                  <span className="ml-1">
                    {isMatched ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 inline" />
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-rose-600 font-bold bg-rose-100 px-2 py-0.5 rounded-md border border-rose-200">
                        <XCircle className="w-3.5 h-3.5" />
                        Đ/A: {blankObj.acceptableAnswers[0]}
                      </span>
                    )}
                  </span>
                )}
              </span>
            );
          }
          return <span key={index}>{part}</span>;
        })}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Game badge & text */}
      <div className="flex items-start gap-3">
        <span className="flex-shrink-0 px-3 py-1 bg-amber-100 text-amber-800 text-xs font-black uppercase rounded-lg border border-amber-200">
          Câu {questionNumber} • {question.points} điểm
        </span>
        <div>
          <div className="text-slate-800 font-semibold text-lg leading-relaxed">
            {question.questionText}
          </div>
          <p className="text-xs text-amber-700 mt-1 font-medium">
            💡 <em>Nhập câu trả lời trực tiếp vào từng ô trống, hoặc bấm chọn nhanh từ ngân hàng từ gợi ý phía dưới.</em>
          </p>
        </div>
      </div>

      {/* The Paragraph with blanks */}
      {renderInteractiveText()}

      {/* Word Bank if provided */}
      {!isReviewMode && question.wordBank && question.wordBank.length > 0 && (
        <div className="p-4 bg-amber-50/70 rounded-2xl border border-amber-200 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-900 uppercase flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-600" />
              Ngân hàng từ gợi ý (Bấm để điền nhanh vào ô đang chọn):
            </span>
            {activeBlankId && (
              <span className="text-xs font-bold text-amber-800 bg-amber-200/80 px-2.5 py-0.5 rounded-full">
                Đang chọn ô: {question.blanks.find(b => b.id === activeBlankId)?.blankIndex}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {question.wordBank.map((word, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleWordBankClick(word)}
                className="px-3.5 py-2 bg-white text-amber-950 font-bold text-sm rounded-xl border border-amber-300 hover:bg-amber-500 hover:text-white hover:border-amber-600 shadow-xs transition-all transform active:scale-95"
              >
                + {word}
              </button>
            ))}
          </div>
        </div>
      )}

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
