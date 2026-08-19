import React, { useState } from 'react';
import { DragDropQuestion as DDType } from '../../types';
import { sounds } from '../../utils/audio';
import { GripVertical, ArrowRightLeft, Layers, CheckCircle2, XCircle, RotateCcw, HelpCircle } from 'lucide-react';

interface DragDropQuestionProps {
  question: DDType;
  questionNumber: number;
  userAnswer?: Record<string, string>; // for matching: pair.id -> selected right text; for categorizing: item.id -> categoryId
  onChangeAnswer: (answer: Record<string, string>) => void;
  isReviewMode?: boolean;
}

export const DragDropQuestion: React.FC<DragDropQuestionProps> = ({
  question,
  questionNumber,
  userAnswer = {},
  onChangeAnswer,
  isReviewMode = false,
}) => {
  // For matching subtype
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  // For categorizing subtype
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  // Dragging state
  const [draggedPayload, setDraggedPayload] = useState<{ type: 'matching-right' | 'category-item'; value: string } | null>(null);

  // Reset answers
  const handleReset = () => {
    if (isReviewMode) return;
    sounds.playClick();
    onChangeAnswer({});
    setSelectedLeftId(null);
    setSelectedItemId(null);
  };

  /* -------------------------------------------------------------
     SUBTYPE 1: MATCHING (Ghép Cột A với Cột B)
  ------------------------------------------------------------- */
  if (question.subtype === 'matching' && question.pairs) {
    // Collect all right options
    const allRightOptions = question.pairs.map(p => p.right);
    // Find options already mapped
    const usedRightOptions = Object.values(userAnswer);

    const handleAssignMatch = (leftPairId: string, rightText: string) => {
      if (isReviewMode) return;
      sounds.playSelect();
      const updated = { ...userAnswer, [leftPairId]: rightText };
      onChangeAnswer(updated);
      setSelectedLeftId(null);
    };

    const handleRemoveMatch = (leftPairId: string) => {
      if (isReviewMode) return;
      sounds.playClick();
      const updated = { ...userAnswer };
      delete updated[leftPairId];
      onChangeAnswer(updated);
    };

    return (
      <div className="space-y-4">
        {/* Game badge & instructions */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex-shrink-0 px-3 py-1 bg-purple-100 text-purple-800 text-xs font-black uppercase rounded-lg border border-purple-200">
              Câu {questionNumber} • {question.points} điểm
            </span>
            <div>
              <div className="text-slate-800 font-semibold text-lg leading-relaxed">
                {question.questionText}
              </div>
              <p className="text-xs text-purple-700 mt-1 font-medium">
                💡 <em>Kéo thả hoặc bấm chọn thẻ ở Cột Trái rồi bấm thẻ tương ứng ở Cột Phải.</em>
              </p>
            </div>
          </div>

          {!isReviewMode && Object.keys(userAnswer).length > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-rose-600 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-rose-50 transition-all flex-shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Làm lại
            </button>
          )}
        </div>

        {/* Matching Board Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          
          {/* CỘT TRÁI (Vế 1) */}
          <div className="space-y-3">
            <div className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5 pb-1">
              <span className="w-2 h-2 rounded-full bg-purple-500"></span>
              CỘT A (Nội dung cần ghép)
            </div>

            {question.pairs.map((pair, idx) => {
              const matchedRight = userAnswer[pair.id];
              const isSelected = selectedLeftId === pair.id;
              const isCorrect = isReviewMode && matchedRight === pair.right;
              const isWrong = isReviewMode && matchedRight && matchedRight !== pair.right;

              return (
                <div
                  key={pair.id}
                  onDragOver={(e) => {
                    e.preventDefault();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (draggedPayload && draggedPayload.type === 'matching-right') {
                      handleAssignMatch(pair.id, draggedPayload.value);
                    }
                  }}
                  onClick={() => {
                    if (isReviewMode) return;
                    setSelectedLeftId(isSelected ? null : pair.id);
                  }}
                  className={`p-4 rounded-2xl border-2 transition-all relative ${
                    isReviewMode
                      ? isCorrect
                        ? 'border-emerald-400 bg-emerald-50/80'
                        : isWrong
                        ? 'border-rose-400 bg-rose-50/80'
                        : 'border-slate-300 bg-slate-50'
                      : isSelected
                      ? 'border-purple-600 bg-purple-50/80 ring-2 ring-purple-400 shadow-md'
                      : matchedRight
                      ? 'border-indigo-300 bg-indigo-50/40 shadow-xs'
                      : 'border-slate-200 bg-white hover:border-purple-300 cursor-pointer'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <span className="w-6 h-6 rounded-lg bg-purple-600 text-white font-bold text-xs flex items-center justify-center flex-shrink-0">
                        {idx + 1}
                      </span>
                      <span className="text-slate-800 font-bold text-sm sm:text-base">
                        {pair.left}
                      </span>
                    </div>

                    {!isReviewMode && matchedRight && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveMatch(pair.id);
                        }}
                        className="text-slate-400 hover:text-rose-500 p-1 text-xs font-bold rounded-md hover:bg-white"
                        title="Hủy ghép"
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  {/* Matched slot */}
                  <div className="mt-3 pt-2.5 border-t border-dashed border-slate-300/80">
                    <div className="text-[11px] font-bold text-slate-400 uppercase mb-1">Được ghép với:</div>
                    {matchedRight ? (
                      <div className="p-2.5 rounded-xl bg-purple-600 text-white font-semibold text-sm shadow-xs flex items-center justify-between">
                        <span>{matchedRight}</span>
                        {isReviewMode && (
                          isCorrect ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                          ) : (
                            <XCircle className="w-4 h-4 text-rose-200" />
                          )
                        )}
                      </div>
                    ) : (
                      <div className="p-2.5 rounded-xl border border-dashed border-purple-300 bg-purple-50/40 text-purple-600 text-xs font-medium text-center">
                        {isSelected ? '👉 Hãy nhấp chọn 1 thẻ ở Cột B bên phải' : 'Thả thẻ hoặc bấm để ghép'}
                      </div>
                    )}

                    {/* Show correct answer in review mode if wrong */}
                    {isReviewMode && !isCorrect && (
                      <div className="mt-1.5 text-xs font-bold text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Đáp án đúng: {pair.right}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* CỘT PHẢI (Vế 2 - Ngân hàng thẻ) */}
          <div className="space-y-3">
            <div className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5 pb-1">
              <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
              CỘT B (Thẻ lựa chọn để ghép)
            </div>

            {allRightOptions.map((optText, optIdx) => {
              const isUsed = usedRightOptions.includes(optText);

              return (
                <div
                  key={optIdx}
                  draggable={!isReviewMode && !isUsed}
                  onDragStart={() => {
                    setDraggedPayload({ type: 'matching-right', value: optText });
                  }}
                  onDragEnd={() => setDraggedPayload(null)}
                  onClick={() => {
                    if (isReviewMode) return;
                    if (selectedLeftId) {
                      handleAssignMatch(selectedLeftId, optText);
                    }
                  }}
                  className={`p-4 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 ${
                    isReviewMode
                      ? 'border-slate-200 bg-slate-50 text-slate-600'
                      : isUsed
                      ? 'border-slate-200 bg-slate-100 text-slate-400 opacity-60'
                      : selectedLeftId
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-900 font-bold hover:bg-indigo-100 cursor-pointer ring-2 ring-indigo-400/40'
                      : 'border-slate-200 bg-white hover:border-indigo-400 text-slate-800 shadow-xs cursor-grab active:cursor-grabbing'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <GripVertical className="w-4 h-4 text-slate-400" />
                    <span className="font-semibold text-sm sm:text-base">{optText}</span>
                  </div>

                  {isUsed && (
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-200 text-slate-600 font-bold">
                      Đã ghép
                    </span>
                  )}
                </div>
              );
            })}
          </div>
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
  }

  /* -------------------------------------------------------------
     SUBTYPE 2: CATEGORIZING (Phân loại vào các nhóm thùng chứa)
  ------------------------------------------------------------- */
  if (question.subtype === 'categorizing' && question.categories && question.items) {
    const unplacedItems = question.items.filter(it => !userAnswer[it.id]);

    const handleAssignCategory = (itemId: string, categoryId: string) => {
      if (isReviewMode) return;
      sounds.playSelect();
      const updated = { ...userAnswer, [itemId]: categoryId };
      onChangeAnswer(updated);
      setSelectedItemId(null);
    };

    const handleRemoveItem = (itemId: string) => {
      if (isReviewMode) return;
      sounds.playClick();
      const updated = { ...userAnswer };
      delete updated[itemId];
      onChangeAnswer(updated);
    };

    return (
      <div className="space-y-5">
        {/* Game header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex-shrink-0 px-3 py-1 bg-purple-100 text-purple-800 text-xs font-black uppercase rounded-lg border border-purple-200">
              Câu {questionNumber} • {question.points} điểm
            </span>
            <div>
              <div className="text-slate-800 font-semibold text-lg leading-relaxed">
                {question.questionText}
              </div>
              <p className="text-xs text-purple-700 mt-1 font-medium">
                💡 <em>Kéo thả các thẻ bên dưới vào đúng hộp phân loại tương ứng, hoặc bấm chọn thẻ rồi bấm vào hộp.</em>
              </p>
            </div>
          </div>

          {!isReviewMode && Object.keys(userAnswer).length > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-rose-600 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-rose-50 transition-all flex-shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Làm lại
            </button>
          )}
        </div>

        {/* Categories Bins Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {question.categories.map((cat) => {
            // Get items placed into this category
            const itemsInCat = question.items!.filter(it => userAnswer[it.id] === cat.id);

            return (
              <div
                key={cat.id}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (draggedPayload && draggedPayload.type === 'category-item') {
                    handleAssignCategory(draggedPayload.value, cat.id);
                  }
                }}
                onClick={() => {
                  if (isReviewMode) return;
                  if (selectedItemId) {
                    handleAssignCategory(selectedItemId, cat.id);
                  }
                }}
                className={`p-4 rounded-3xl border-2 transition-all min-h-[180px] flex flex-col justify-between ${
                  selectedItemId
                    ? 'border-purple-500 bg-purple-50/40 ring-2 ring-purple-300/60 cursor-pointer'
                    : 'border-slate-200 bg-slate-50/80 hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-3">
                    <h4 className="font-black text-slate-800 text-base flex items-center gap-2">
                      <Layers className="w-5 h-5 text-purple-600" />
                      {cat.title}
                    </h4>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                      {itemsInCat.length} thẻ
                    </span>
                  </div>

                  {/* Dropped items */}
                  <div className="space-y-2">
                    {itemsInCat.map(it => {
                      const isCorrect = isReviewMode && it.correctCategoryId === cat.id;
                      const isWrong = isReviewMode && it.correctCategoryId !== cat.id;

                      return (
                        <div
                          key={it.id}
                          className={`p-3 rounded-xl border font-bold text-sm flex items-center justify-between gap-2 shadow-xs ${
                            isReviewMode
                              ? isCorrect
                                ? 'bg-emerald-100 border-emerald-300 text-emerald-950'
                                : 'bg-rose-100 border-rose-300 text-rose-950 line-through'
                              : 'bg-white border-slate-200 text-slate-800'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span>{it.content}</span>
                          </div>

                          {!isReviewMode ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemoveItem(it.id);
                              }}
                              className="text-slate-400 hover:text-rose-500 p-1"
                              title="Gỡ khỏi nhóm"
                            >
                              ✕
                            </button>
                          ) : (
                            isCorrect ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <XCircle className="w-4 h-4 text-rose-600" />
                            )
                          )}
                        </div>
                      );
                    })}

                    {itemsInCat.length === 0 && (
                      <div className="py-8 text-center text-slate-400 text-xs font-medium border-2 border-dashed border-slate-200 rounded-2xl">
                        {selectedItemId ? '👉 Bấm vào đây để đặt thẻ vào nhóm này' : 'Kéo thả hoặc chọn thẻ thả vào đây'}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Unplaced Items Bank (if any left) */}
        {!isReviewMode && unplacedItems.length > 0 && (
          <div className="p-4 bg-purple-50/60 rounded-2xl border border-purple-200 space-y-2">
            <div className="text-xs font-bold text-purple-900 uppercase flex items-center gap-1.5">
              <ArrowRightLeft className="w-4 h-4" />
              Thẻ chưa phân loại (Bấm chọn hoặc kéo thả):
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {unplacedItems.map(it => {
                const isSelected = selectedItemId === it.id;
                return (
                  <button
                    key={it.id}
                    type="button"
                    draggable
                    onDragStart={() => setDraggedPayload({ type: 'category-item', value: it.id })}
                    onDragEnd={() => setDraggedPayload(null)}
                    onClick={() => setSelectedItemId(isSelected ? null : it.id)}
                    className={`px-4 py-2.5 rounded-xl font-bold text-sm border-2 transition-all flex items-center gap-2 cursor-grab active:cursor-grabbing ${
                      isSelected
                        ? 'bg-purple-600 text-white border-purple-700 shadow-md scale-105'
                        : 'bg-white text-slate-800 border-slate-200 hover:border-purple-400 shadow-xs'
                    }`}
                  >
                    <GripVertical className="w-3.5 h-3.5 opacity-60" />
                    <span>{it.content}</span>
                  </button>
                );
              })}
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
  }

  return <div>Định dạng câu hỏi kéo thả không hỗ trợ.</div>;
};
