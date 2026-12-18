// Lộ trình 12 tuần 4.5 → 6.5-7.0 (giáo viên có thể sửa file này)

export const DAYS = ["Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy", "Chủ Nhật"];

export const WEEKLY_ROUTINE = [
  { vocab: "15 từ mới theo chủ đề tuần + ôn flashcard", grammar: "1 chủ điểm ngữ pháp mới + 20 câu bài tập", skill: "Reading: 1 passage theo dạng câu hỏi của tuần", submit: "Điểm Reading", link: "/practice?skill=READING" },
  { vocab: "15 từ mới + ôn", grammar: "Ôn chủ điểm ngữ pháp, viết 5 câu có dùng nó", skill: "Writing Task 1: phân tích đề, viết 1 bài 150 từ (20 phút)", submit: "Bài Task 1", link: "/practice?skill=WRITING" },
  { vocab: "15 từ mới + ôn", grammar: "Sửa bài Task 1 theo nhận xét của giáo viên, viết lại", skill: "Listening: 1–2 section + nghe chép chính tả 5 phút", submit: "Điểm Listening", link: "/practice?skill=LISTENING" },
  { vocab: "Collocation + paraphrase của từ trong tuần", grammar: "Chủ điểm ngữ pháp thứ 2 hoặc câu phức", skill: "Speaking: Part 1 + Part 2 (ghi âm), shadowing 10 phút", submit: "File ghi âm Speaking", link: "/practice?skill=SPEAKING" },
  { vocab: "15 từ mới + ôn", grammar: "Đọc bài mẫu band 7, gạch chân cấu trúc hay", skill: "Writing Task 2: lập dàn ý, viết bài 250 từ (40 phút)", submit: "Bài Task 2", link: "/practice?skill=WRITING" },
  { vocab: "Mini test từ vựng cả tuần (game/quiz)", grammar: "Sửa bài Task 2, xem lại sổ lỗi sai", skill: "Reading + Listening timed + Speaking Part 3", submit: "Điểm test, bài Task 2 viết lại", link: "/mistakes" },
  { vocab: "Ôn flashcard nhẹ", grammar: "Nghỉ", skill: "Thi thử full test (tuần 1, 4, 8, 10, 12) hoặc xem video/podcast 30 phút", submit: "Điểm full test", link: "/practice?kind=MOCK" },
];

export const WEEKS = [
  { week: 1, phase: "Nền tảng", grammar: "12 thì (hiện tại, quá khứ, hiện tại hoàn thành)", reading: "Test đầu vào; skimming, scanning", listening: "Test đầu vào; Section 1", writing: "Viết câu đúng ngữ pháp, cấu trúc đoạn văn", speaking: "Part 1: chủ đề quen thuộc", topic: "Education" },
  { week: 2, phase: "Nền tảng", grammar: "Câu điều kiện, so sánh", reading: "True/False/Not Given", listening: "Section 2 (map, multiple choice)", writing: "Task 1: line graph, ngôn ngữ xu hướng", speaking: "Part 1 + âm cuối, trọng âm", topic: "Technology" },
  { week: 3, phase: "Nền tảng", grammar: "Mệnh đề quan hệ", reading: "Matching headings", listening: "Section 3 (thảo luận học thuật)", writing: "Task 1: bar chart, table", speaking: "Part 2: cấu trúc trả lời 2 phút", topic: "Environment" },
  { week: 4, phase: "Nền tảng", grammar: "Câu bị động", reading: "Sentence/summary completion", listening: "Section 4 (bài giảng)", writing: "Task 2: 4 dạng đề, mở bài và thân bài; full test giữa kỳ 1", speaking: "Part 2: kể chuyện, thì quá khứ", topic: "Health" },
  { week: 5, phase: "Kỹ năng", grammar: "Câu phức, liên từ nâng cao", reading: "Multiple choice, matching information", listening: "Multiple choice nhiều đáp án", writing: "Task 1: pie chart, mixed charts", speaking: "Part 3: quan điểm, giải thích, ví dụ", topic: "Work" },
  { week: 6, phase: "Kỹ năng", grammar: "Mệnh đề danh từ, đảo ngữ cơ bản", reading: "Matching features, sentence endings", listening: "Paraphrase, bẫy đáp án", writing: "Task 2: opinion + discussion", speaking: "Part 3: so sánh, dự đoán", topic: "Crime" },
  { week: 7, phase: "Kỹ năng", grammar: "Danh từ hóa, câu rút gọn", reading: "Passage 3 khó, ý tác giả", listening: "Section 3–4 timed", writing: "Task 1: process, map", speaking: "Fluency: nói liên tục, giảm á ờ", topic: "Media" },
  { week: 8, phase: "Kỹ năng", grammar: "Ôn tổng hợp, sửa lỗi hay gặp", reading: "1 full test + phân tích lỗi", listening: "1 full test + phân tích lỗi", writing: "Task 2: problem-solution, two-part; full test giữa kỳ 2", speaking: "Full Speaking mock 1", topic: "Globalisation" },
  { week: 9, phase: "Luyện đề", grammar: "Ngữ pháp band 7: câu phức đa dạng", reading: "2 full test, 20 phút/passage", listening: "2 full test", writing: "2 Task 1 + 2 Task 2 timed", speaking: "2 mock Speaking", topic: "Urbanisation" },
  { week: 10, phase: "Luyện đề", grammar: "Sửa lỗi cá nhân từ sổ lỗi sai", reading: "2 full test; full test lớn tuần 10", listening: "2 full test", writing: "Viết theo band descriptors", speaking: "Mock + idiom, từ ít phổ biến", topic: "Culture" },
  { week: 11, phase: "Luyện đề", grammar: "Ôn theo điểm yếu", reading: "2 full test", listening: "2 full test", writing: "3 bài Task 2 đề gần đây (forecast)", speaking: "Speaking forecast quý hiện tại", topic: "Transport" },
  { week: 12, phase: "Luyện đề", grammar: "Ôn nhẹ", reading: "Full test cuối khóa", listening: "Full test cuối khóa", writing: "Full Writing test cuối khóa", speaking: "Full Speaking mock, chiến thuật ngày thi", topic: "Science" },
];

export function currentWeek(start: Date | null | undefined) {
  if (!start) return 1;
  const days = Math.floor((Date.now() - new Date(start).getTime()) / 86400000);
  return Math.min(12, Math.max(1, Math.floor(days / 7) + 1));
}

export function todayIndex() {
  // 0 = Thứ Hai ... 6 = Chủ Nhật, theo giờ Việt Nam
  const d = new Date(Date.now() + 7 * 3600 * 1000).getUTCDay();
  return (d + 6) % 7;
}
