// Mẫu các dạng câu hỏi IELTS (theo format thi hiện hành của ielts.org): chèn vào ô câu hỏi rồi sửa nội dung.
export const QUESTION_TEMPLATES: { group: string; name: string; text: string }[] = [
  // ---- Listening ----
  { group: "Listening", name: "Form completion (điền form)", text: `# Questions 1-5: Complete the form below. Write ONE WORD AND/OR A NUMBER for each answer.
CLOZE | BOOKING FORM
Name: Sarah {Bennett}
Phone number: {07946312588/07946 312 588}
Day of lessons: {Tuesday} evenings
Start date: {14th/14} March
Cost for non-members: £{60}
END` },
  { group: "Listening", name: "Note completion (điền ghi chú)", text: `# Questions 6-10: Complete the notes below. Write NO MORE THAN TWO WORDS for each answer.
CLOZE | City Library – information for new members
- Opening hours: 9 am to {8 pm/8pm/8}
- Bring a {passport/photo ID} to register
- Maximum of {12/twelve} books at a time
- Fines are charged for {late returns}
END` },
  { group: "Listening", name: "Table completion (điền bảng)", text: `# Questions 11-14: Complete the table below. Write ONE WORD ONLY for each answer.
CLOZE | Tours available
| Tour | Starts at | Special feature |
| Harbour | {9.30/9:30} am | visit to a {lighthouse} |
| Old town | 2 pm | includes a {lunch/meal} |
| Night walk | 8 pm | see {bats} |
END` },
  { group: "Listening", name: "Flow-chart completion", text: `# Questions 15-17: Complete the flow-chart below. Choose THREE answers from the box.
CLOZE | How to apply for a parking permit | A. photo; B. fee; C. form; D. letter; E. interview
Fill in the online {C}
↓
Upload a recent {A}
↓
Pay the {B} by card
END` },
  { group: "Listening", name: "Multiple choice (1 đáp án)", text: `# Questions 18-19: Choose the correct letter, A, B or C.
MCQ | Why did the speaker choose this university? | A. It is close to home; B. It has a good reputation; C. It offered a scholarship | B |
MCQ | What does the speaker say about the course? | A. It is very practical; B. It is too theoretical; C. It is quite short | A |` },
  { group: "Listening", name: "Choose TWO letters", text: `# Questions 20-21: Choose TWO letters, A-E.
MULTI | Which TWO things does the speaker recommend bringing? | A. a map; B. a water bottle; C. a camera; D. warm clothes; E. some cash | B,D | water and warm clothes` },
  { group: "Listening", name: "Map / plan labelling (nhớ tải ảnh bản đồ vào ô Ảnh)", text: `# Questions 22-25: Label the map below. Write the correct letter, A-H, next to Questions 22-25.
MATCH | Café | A;B;C;D;E;F;G;H | C |
MATCH | Toilets | A;B;C;D;E;F;G;H | F |
MATCH | Gift shop | A;B;C;D;E;F;G;H | A |
MATCH | Car park | A;B;C;D;E;F;G;H | H |` },
  { group: "Listening", name: "Matching (nối thông tin)", text: `# Questions 26-28: What does the speaker say about each place? Choose THREE answers from the box.
MATCH | The museum | A. too crowded; B. good value; C. closed on Mondays; D. recently renovated | D |
MATCH | The park | A. too crowded; B. good value; C. closed on Mondays; D. recently renovated | A |
MATCH | The gallery | A. too crowded; B. good value; C. closed on Mondays; D. recently renovated | C |` },
  { group: "Listening", name: "Sentence completion / short answer", text: `# Questions 29-30: Answer the questions below. Write NO MORE THAN TWO WORDS for each answer.
GAP | What does the company produce? ____ | | solar panels |
GAP | Where will the next meeting be held? In the ____ | | main hall/hall |` },
  // ---- Reading ----
  { group: "Reading", name: "True / False / Not Given", text: `# Questions 1-3: Do the following statements agree with the information in the passage? Write TRUE, FALSE or NOT GIVEN.
TFNG | Green roofs were first developed in the last twenty years. | | FALSE | Đoạn A
TFNG | Green roofs help to reduce flooding. | | TRUE | Đoạn B
TFNG | Most buildings in Toronto have green roofs. | | NOT GIVEN | Không nhắc tới` },
  { group: "Reading", name: "Yes / No / Not Given (quan điểm tác giả)", text: `# Questions 4-5: Do the following statements agree with the views of the writer? Write YES, NO or NOT GIVEN.
YNNG | Cities should make green roofs compulsory. | | NO | Đoạn E
YNNG | Green roofs are worth the extra cost. | | YES | Đoạn D` },
  { group: "Reading", name: "Matching headings", text: `# Questions 6-8: Choose the correct heading for each paragraph from the list of headings below.
MATCH | Paragraph A | i. A long history; ii. Environmental benefits; iii. Practical problems; iv. Government support | i |
MATCH | Paragraph B | i. A long history; ii. Environmental benefits; iii. Practical problems; iv. Government support | ii |
MATCH | Paragraph C | i. A long history; ii. Environmental benefits; iii. Practical problems; iv. Government support | iii |` },
  { group: "Reading", name: "Matching information (đoạn nào chứa thông tin)", text: `# Questions 9-10: Which paragraph contains the following information? Write the correct letter, A-E.
MATCH | an example of a law in another country | A;B;C;D;E | D |
MATCH | a reference to the cost of installation | A;B;C;D;E | C |` },
  { group: "Reading", name: "Matching features (nối người/đặc điểm)", text: `# Questions 11-12: Match each statement with the correct researcher, A-C.
MATCH | believes the method is too expensive | A. Dr Smith; B. Prof. Lee; C. Dr Patel | B |
MATCH | carried out the first large study | A. Dr Smith; B. Prof. Lee; C. Dr Patel | A |` },
  { group: "Reading", name: "Matching sentence endings", text: `# Questions 13-14: Complete each sentence with the correct ending, A-D.
MATCH | Green roofs keep buildings cool because | A. they absorb rainwater.; B. the soil acts as insulation.; C. they are cheap.; D. plants need sunlight. | B |
MATCH | City drains are under less pressure because | A. they absorb rainwater.; B. the soil acts as insulation.; C. they are cheap.; D. plants need sunlight. | A |` },
  { group: "Reading", name: "Summary completion (từ trong bài)", text: `# Questions 15-17: Complete the summary below. Choose NO MORE THAN TWO WORDS from the passage for each answer.
CLOZE | Green roofs
Green roofs can reduce the amount of water flowing into city {drains}. The soil also works as {insulation}, so buildings stay cool. However, older buildings may need to be {strengthened} first.
END` },
  { group: "Reading", name: "Summary completion (chọn từ trong khung)", text: `# Questions 18-20: Complete the summary using the list of words, A-F, below.
CLOZE | Benefits of green roofs | A. cost; B. heat; C. rain; D. wildlife; E. noise; F. design
Green roofs absorb {C} and reduce {B} in summer. They also provide a home for {D}.
END` },
  { group: "Reading", name: "Diagram labelling (nhớ tải ảnh sơ đồ vào ô Ảnh)", text: `# Questions 21-22: Label the diagram below. Choose ONE WORD ONLY from the passage.
CLOZE | Layers of a green roof
Top layer: {plants}
Middle layer: {soil}
END` },
  { group: "Reading", name: "Multiple choice / Choose TWO", text: `# Questions 23-25
MCQ | What is the main purpose of the passage? | A. to compare roof types; B. to explain the benefits and problems of green roofs; C. to criticise city planners; D. to describe a new invention | B |
MULTI | Which TWO problems with green roofs are mentioned? | A. high cost; B. noise; C. maintenance; D. fire risk; E. ugly appearance | A,C |` },
];
