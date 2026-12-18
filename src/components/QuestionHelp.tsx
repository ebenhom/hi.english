export default function QuestionHelp() {
  return (
    <details className="rounded-xl bg-cloud p-3 text-xs">
      <summary className="cursor-pointer font-semibold">Cách nhập câu hỏi (bấm để xem)</summary>
      <div className="mt-2 space-y-1.5">
        <p>Mỗi câu một dòng: <code>LOẠI | câu hỏi | các lựa chọn (cách nhau bằng ;) | đáp án | giải thích</code></p>
        <p>Dòng bắt đầu bằng <code>#</code> là tiêu đề nhóm câu (vd: <code># Questions 1–5: TRUE/FALSE/NOT GIVEN</code>).</p>
        <p>Loại câu: <b>TFNG</b>, <b>YNNG</b>, <b>MCQ</b> (1 đáp án), <b>MULTI</b> (chọn 2–3 đáp án, đáp án viết <code>B,D</code>; mỗi chữ đúng 1 điểm như thi thật), <b>MATCH</b> (chọn từ danh sách: matching headings/features/sentence endings, map labelling), <b>GAP</b> (điền 1 chỗ trống), <b>REWRITE</b> (viết lại câu).</p>
        <p><b>CLOZE</b> = đoạn văn / form / ghi chú / bảng / flow-chart có nhiều chỗ trống, học sinh điền ngay trong đoạn. Viết đáp án trong ngoặc nhọn <code>{"{...}"}</code>, kết thúc bằng dòng <code>END</code>. Dòng bắt đầu bằng <code>|</code> sẽ thành bảng. Thêm danh sách từ (A. ...; B. ...) sau dấu <code>|</code> thứ hai để học sinh chọn chữ cái.</p>
        <p>Nhiều đáp án chấp nhận được: cách nhau bằng <code>/</code> (vd: <code>14/14th/fourteenth</code>). Không phân biệt hoa thường.</p>
        <pre className="mt-2 overflow-x-auto rounded-lg bg-white p-2">{`# Questions 1-3: TRUE / FALSE / NOT GIVEN
TFNG | The museum opened in 1990. | | FALSE | Đoạn B: opened in 1985
MCQ | What is the writer's main purpose? | A. to compare; B. to explain; C. to criticise | B |
MULTI | Which TWO are mentioned? | A. cost; B. noise; C. safety; D. size | A,C |
MATCH | Paragraph A | i. A new idea; ii. Early history; iii. Costs | ii |
CLOZE | Complete the notes. ONE WORD ONLY
Name: Sarah {Bennett}
| Day | Time |
| Tuesday | {6.30/6:30} pm |
END`}</pre>
        <p>Nhanh nhất: chọn một mẫu trong ô <b>“Chèn mẫu dạng câu hỏi IELTS”</b> rồi sửa nội dung.</p>
      </div>
    </details>
  );
}
