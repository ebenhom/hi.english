export default function QuestionHelp() {
  return (
    <details className="rounded-xl bg-cloud p-3 text-xs">
      <summary className="cursor-pointer font-semibold">Cách nhập câu hỏi (bấm để xem)</summary>
      <div className="mt-2 space-y-1.5">
        <p>Mỗi câu một dòng: <code>LOẠI | câu hỏi | các lựa chọn (cách nhau bằng ;) | đáp án | giải thích</code></p>
        <p>Dòng bắt đầu bằng <code>#</code> là tiêu đề nhóm câu (vd: <code># Questions 1–5: TRUE/FALSE/NOT GIVEN</code>).</p>
        <p>Loại câu: <b>TFNG</b> (True/False/Not Given), <b>YNNG</b> (Yes/No/Not Given), <b>MCQ</b> (trắc nghiệm), <b>MATCH</b> (chọn từ danh sách, vd matching headings), <b>GAP</b> (điền từ), <b>REWRITE</b> (viết lại câu).</p>
        <p>Nhiều đáp án chấp nhận được: cách nhau bằng <code>/</code> (vd: <code>14/14th/fourteenth</code>). Không phân biệt hoa thường.</p>
        <pre className="mt-2 overflow-x-auto rounded-lg bg-white p-2">{`# Questions 1-3: TRUE / FALSE / NOT GIVEN
TFNG | The museum opened in 1990. | | FALSE | Đoạn B: opened in 1985
MCQ | What is the writer's main purpose? | A. to compare; B. to explain; C. to criticise | B |
MATCH | Paragraph A | i. A new idea; ii. Early history; iii. Costs | ii |
GAP | The bridge was completed in ____. | | 1885 |`}</pre>
      </div>
    </details>
  );
}
