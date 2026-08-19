import * as XLSX from 'xlsx';
import { ExamSubmission } from '../types';

export const exportSubmissionsToExcel = (submissions: ExamSubmission[], titleSuffix = 'Tat_Ca') => {
  if (!submissions || submissions.length === 0) {
    alert('Không có dữ liệu bài nộp để xuất Excel!');
    return;
  }

  // 1. Create Workbook
  const wb = XLSX.utils.book_new();

  // 2. Sheet 1: Bảng Điểm Chi Tiết
  const detailedData = submissions.map((sub, idx) => {
    const min = Math.floor(sub.durationSeconds / 60);
    const sec = sub.durationSeconds % 60;
    const timeFormatted = `${min}p ${sec < 10 ? '0' : ''}${sec}s`;
    const dateFormatted = new Date(sub.submitTime).toLocaleString('vi-VN');

    return {
      'STT': idx + 1,
      'Mã Học Sinh': sub.student.studentCode || `HS-${idx + 1}`,
      'Họ và Tên': sub.student.fullName,
      'Lớp': sub.student.className,
      'Giới Tính': sub.student.gender,
      'Khối': `Khối ${sub.student.grade}`,
      'Trường Học': sub.student.schoolName || 'THCS',
      'Tên Bài Kiểm Tra': sub.examTitle,
      'Môn Học': sub.subject,
      'Trò 1: Trắc Nghiệm': `${sub.gameFormatScores.multiple_choice?.score ?? 0}/${sub.gameFormatScores.multiple_choice?.maxScore ?? 0}`,
      'Trò 2: Đúng / Sai': `${sub.gameFormatScores.true_false?.score ?? 0}/${sub.gameFormatScores.true_false?.maxScore ?? 0}`,
      'Trò 3: Kéo Thả': `${sub.gameFormatScores.drag_drop?.score ?? 0}/${sub.gameFormatScores.drag_drop?.maxScore ?? 0}`,
      'Trò 4: Điền Khuyết': `${sub.gameFormatScores.fill_blank?.score ?? 0}/${sub.gameFormatScores.fill_blank?.maxScore ?? 0}`,
      'Tổng Điểm (Thang 10)': sub.totalScore,
      'Tỉ Lệ (%)': `${sub.scorePercentage}%`,
      'Xếp Loại': sub.rank,
      'Thời Gian Làm Bài': timeFormatted,
      'Thời Điểm Nộp': dateFormatted,
      'Nhận Xét Của GV': sub.teacherFeedback || '',
    };
  });

  const wsDetailed = XLSX.utils.json_to_sheet(detailedData);

  // Set column widths for Sheet 1
  wsDetailed['!cols'] = [
    { wch: 6 },  // STT
    { wch: 14 }, // Mã HS
    { wch: 25 }, // Họ tên
    { wch: 8 },  // Lớp
    { wch: 10 }, // Giới tính
    { wch: 10 }, // Khối
    { wch: 20 }, // Trường
    { wch: 35 }, // Tên đề
    { wch: 18 }, // Môn
    { wch: 18 }, // Trò 1
    { wch: 18 }, // Trò 2
    { wch: 18 }, // Trò 3
    { wch: 18 }, // Trò 4
    { wch: 20 }, // Điểm tổng
    { wch: 12 }, // %
    { wch: 14 }, // Xếp loại
    { wch: 18 }, // Thời gian
    { wch: 22 }, // Ngày nộp
    { wch: 35 }, // Nhận xét
  ];

  XLSX.utils.book_append_sheet(wb, wsDetailed, 'Bang_Diem_Chi_Tiet');

  // 3. Sheet 2: Thống Kê Theo Lớp
  const classMap: Record<string, ExamSubmission[]> = {};
  submissions.forEach(sub => {
    const cls = sub.student.className || 'Chưa rõ';
    if (!classMap[cls]) classMap[cls] = [];
    classMap[cls].push(sub);
  });

  const classStatsData = Object.entries(classMap).map(([className, list]) => {
    const count = list.length;
    const totalScoreSum = list.reduce((sum, s) => sum + s.totalScore, 0);
    const avgScore = Math.round((totalScoreSum / count) * 10) / 10;
    const maxScore = Math.max(...list.map(s => s.totalScore));
    const minScore = Math.min(...list.map(s => s.totalScore));

    const countXuatSac = list.filter(s => s.rank === 'Xuất sắc').length;
    const countGioi = list.filter(s => s.rank === 'Giỏi').length;
    const countKha = list.filter(s => s.rank === 'Khá').length;
    const countTB = list.filter(s => s.rank === 'Trung bình').length;
    const countCanCoGang = list.filter(s => s.rank === 'Cần cố gắng').length;

    return {
      'Lớp': className,
      'Sĩ Số Tham Gia': count,
      'Điểm Trung Bình (ĐTB)': avgScore,
      'Điểm Cao Nhất': maxScore,
      'Điểm Thấp Nhất': minScore,
      'Xuất sắc (>=9)': `${countXuatSac} (${Math.round((countXuatSac / count) * 100)}%)`,
      'Giỏi (8.0 - 8.9)': `${countGioi} (${Math.round((countGioi / count) * 100)}%)`,
      'Khá (6.5 - 7.9)': `${countKha} (${Math.round((countKha / count) * 100)}%)`,
      'Trung Bình (5.0 - 6.4)': `${countTB} (${Math.round((countTB / count) * 100)}%)`,
      'Cần Cố Gắng (<5.0)': `${countCanCoGang} (${Math.round((countCanCoGang / count) * 100)}%)`,
      'Tỉ Lệ Đạt (>=5.0)': `${Math.round(((count - countCanCoGang) / count) * 100)}%`,
    };
  });

  const wsClass = XLSX.utils.json_to_sheet(classStatsData);
  wsClass['!cols'] = [
    { wch: 10 },
    { wch: 15 },
    { wch: 22 },
    { wch: 15 },
    { wch: 15 },
    { wch: 18 },
    { wch: 18 },
    { wch: 18 },
    { wch: 20 },
    { wch: 20 },
    { wch: 18 },
  ];
  XLSX.utils.book_append_sheet(wb, wsClass, 'Thong_Ke_Theo_Lop');

  // 4. Sheet 3: Phân Tích Hiệu Quả 4 Trò Chơi
  const gameStats = [
    { type: 'multiple_choice', title: 'Trò 1: Trắc nghiệm khách quan nhiều lựa chọn' },
    { type: 'true_false', title: 'Trò 2: Trắc nghiệm Đúng / Sai (đa ý)' },
    { type: 'drag_drop', title: 'Trò 3: Kéo thả ghép nối & phân loại' },
    { type: 'fill_blank', title: 'Trò 4: Điền khuyết đoạn văn & khái niệm' },
  ].map((g) => {
    let sumPct = 0;
    let validCount = 0;

    submissions.forEach(sub => {
      const gScore = (sub.gameFormatScores as any)[g.type];
      if (gScore && gScore.maxScore > 0) {
        sumPct += gScore.percentage;
        validCount++;
      }
    });

    const avgPct = validCount > 0 ? Math.round(sumPct / validCount) : 0;
    let comment = 'Học sinh tiếp thu tốt';
    if (avgPct < 50) comment = 'Cần củng cố thêm kỹ năng và luyện tập nhiều hơn';
    else if (avgPct < 70) comment = 'Mức độ hiểu bài trung bình khá, cần rèn luyện phản xạ';
    else if (avgPct >= 85) comment = 'Học sinh làm chủ hoàn toàn dạng bài này';

    return {
      'Dạng Thức Trò Chơi': g.title,
      'Số Lượt Đánh Giá': validCount,
      'Tỉ Lệ Đạt Trung Bình (%)': `${avgPct}%`,
      'Đánh Giá Sư Phạm': comment,
    };
  });

  const wsGames = XLSX.utils.json_to_sheet(gameStats);
  wsGames['!cols'] = [
    { wch: 45 },
    { wch: 18 },
    { wch: 25 },
    { wch: 50 },
  ];
  XLSX.utils.book_append_sheet(wb, wsGames, 'Phan_Tich_4_Tro_Choi');

  // 5. Generate and download file
  const today = new Date().toISOString().split('T')[0];
  const filename = `Bao_Cao_Kiem_Tra_THCS_${titleSuffix}_${today}.xlsx`;
  XLSX.writeFile(wb, filename);
};
