// Dữ liệu mẫu (tự soạn, không vi phạm bản quyền). Chạy nhiều lần không bị trùng.
import type { PrismaClient } from "@prisma/client";

type WordRow = [string, string, string, string, string, string, string, string];
// word, ipa, pos, nghĩa, định nghĩa, ví dụ, collocation, đồng/trái nghĩa

const VOCAB: { title: string; topic: string; level: string; exam?: string; description: string; words: WordRow[] }[] = [
  {
    title: "Education – Core words", topic: "Education", level: "Band 5.5",
    description: "Từ vựng chủ đề giáo dục hay gặp trong Writing Task 2 và Speaking.",
    words: [
      ["curriculum", "/kəˈrɪkjələm/", "n", "chương trình học", "the subjects included in a course of study", "Schools should include practical skills in the curriculum.", "national curriculum, broaden the curriculum", "syllabus"],
      ["tuition", "/tjuˈɪʃn/", "n", "học phí; sự giảng dạy", "money paid for teaching, or the teaching itself", "Many students work part-time to pay their tuition fees.", "tuition fees, private tuition", "fees"],
      ["compulsory", "/kəmˈpʌlsəri/", "adj", "bắt buộc", "required by law or a rule", "Physical education should be compulsory for all pupils.", "compulsory subject, compulsory education", "mandatory ≠ optional"],
      ["literacy", "/ˈlɪtərəsi/", "n", "khả năng đọc viết", "the ability to read and write", "Literacy rates have risen sharply in developing countries.", "literacy rate, digital literacy", "≠ illiteracy"],
      ["acquire", "/əˈkwaɪə(r)/", "v", "tiếp thu, đạt được", "to gain knowledge or a skill", "Children acquire languages more easily than adults.", "acquire knowledge, acquire skills", "gain, obtain"],
      ["assess", "/əˈses/", "v", "đánh giá", "to judge the quality or level of something", "Students are assessed through exams and coursework.", "assess performance, assess progress", "evaluate"],
      ["discipline", "/ˈdɪsəplɪn/", "n", "kỷ luật", "training people to obey rules", "Strict discipline does not always improve results.", "maintain discipline, self-discipline", "control"],
      ["vocational", "/vəʊˈkeɪʃənl/", "adj", "thuộc về nghề nghiệp", "connected with skills for a particular job", "Vocational training prepares young people for work.", "vocational training, vocational course", "practical ≠ academic"],
      ["motivate", "/ˈməʊtɪveɪt/", "v", "tạo động lực", "to make someone want to do something", "Good teachers motivate students to learn independently.", "highly motivated, motivate somebody to do", "encourage, inspire"],
      ["drop out", "/drɒp aʊt/", "phr v", "bỏ học", "to leave school or a course before finishing", "Some teenagers drop out of school to support their families.", "drop out of school/university", "quit"],
    ],
  },
  {
    title: "Environment – Essentials", topic: "Environment", level: "Band 5.5",
    description: "Từ vựng chủ đề môi trường: ô nhiễm, biến đổi khí hậu, giải pháp.",
    words: [
      ["pollution", "/pəˈluːʃn/", "n", "sự ô nhiễm", "damage caused to air, water or land by harmful substances", "Air pollution is a serious problem in big cities.", "air pollution, reduce pollution", "contamination"],
      ["emission", "/iˈmɪʃn/", "n", "khí thải", "gas or other substance sent into the air", "Governments must cut carbon emissions.", "carbon emissions, cut/reduce emissions", "discharge"],
      ["renewable", "/rɪˈnjuːəbl/", "adj", "tái tạo được", "able to be replaced naturally", "Solar and wind are renewable sources of energy.", "renewable energy, renewable resources", "≠ non-renewable"],
      ["deforestation", "/ˌdiːˌfɒrɪˈsteɪʃn/", "n", "nạn phá rừng", "the cutting down of trees over a large area", "Deforestation destroys the habitats of many species.", "large-scale deforestation, combat deforestation", "≠ reforestation"],
      ["sustainable", "/səˈsteɪnəbl/", "adj", "bền vững", "able to continue without harming the environment", "We need more sustainable ways of producing food.", "sustainable development, sustainable lifestyle", "eco-friendly"],
      ["habitat", "/ˈhæbɪtæt/", "n", "môi trường sống", "the natural home of an animal or plant", "Rising sea levels threaten coastal habitats.", "natural habitat, habitat loss", "environment"],
      ["dispose of", "/dɪˈspəʊz əv/", "phr v", "vứt bỏ, xử lý", "to get rid of something", "Factories must dispose of waste safely.", "dispose of waste/rubbish", "throw away"],
      ["conserve", "/kənˈsɜːv/", "v", "bảo tồn, tiết kiệm", "to protect something or use it carefully", "We should conserve water during the dry season.", "conserve energy, conserve wildlife", "preserve ≠ waste"],
      ["fossil fuel", "/ˈfɒsl fjuːəl/", "n", "nhiên liệu hóa thạch", "fuel such as coal or oil formed from ancient plants and animals", "Burning fossil fuels contributes to global warming.", "burn fossil fuels, reliance on fossil fuels", ""],
      ["endangered", "/ɪnˈdeɪndʒəd/", "adj", "có nguy cơ tuyệt chủng", "at risk of no longer existing", "The tiger is an endangered species.", "endangered species, critically endangered", "threatened"],
    ],
  },
  {
    title: "Technology – Upper words", topic: "Technology", level: "Band 6.5", exam: "IELTS",
    description: "Từ vựng công nghệ nâng cao cho band 6.5+.",
    words: [
      ["innovation", "/ˌɪnəˈveɪʃn/", "n", "sự đổi mới", "a new idea, method or invention", "Technological innovation has changed the way we work.", "technological innovation, drive innovation", "invention"],
      ["obsolete", "/ˈɒbsəliːt/", "adj", "lỗi thời", "no longer used because something newer exists", "Many jobs may become obsolete because of automation.", "become obsolete, render something obsolete", "outdated ≠ up-to-date"],
      ["automation", "/ˌɔːtəˈmeɪʃn/", "n", "tự động hóa", "the use of machines to do work instead of people", "Automation has reduced the need for factory workers.", "industrial automation, the rise of automation", "mechanisation"],
      ["breakthrough", "/ˈbreɪkθruː/", "n", "bước đột phá", "an important new discovery", "Scientists have made a breakthrough in cancer research.", "make a breakthrough, major breakthrough", "advance"],
      ["addictive", "/əˈdɪktɪv/", "adj", "gây nghiện", "making you unable to stop doing or using it", "Social media apps are designed to be addictive.", "highly addictive, addictive behaviour", "habit-forming"],
      ["privacy", "/ˈprɪvəsi/", "n", "sự riêng tư", "the state of being free from public attention", "Online users are worried about their privacy.", "invade privacy, data privacy", ""],
      ["cutting-edge", "/ˌkʌtɪŋ ˈedʒ/", "adj", "tiên tiến nhất", "the newest and most advanced", "The hospital uses cutting-edge medical equipment.", "cutting-edge technology/research", "state-of-the-art"],
      ["reliance", "/rɪˈlaɪəns/", "n", "sự phụ thuộc", "the state of depending on something", "Our reliance on smartphones is increasing.", "heavy reliance on, reduce reliance", "dependence"],
      ["facilitate", "/fəˈsɪlɪteɪt/", "v", "tạo điều kiện, làm dễ dàng", "to make something easier", "The internet facilitates communication across the world.", "facilitate learning, facilitate communication", "enable, help"],
      ["drawback", "/ˈdrɔːbæk/", "n", "nhược điểm", "a disadvantage or problem", "The main drawback of online learning is a lack of interaction.", "major drawback, the drawbacks of", "disadvantage ≠ benefit"],
    ],
  },
];

const GRAMMAR = [
  {
    title: "Hiện tại hoàn thành và Quá khứ đơn", topic: "Thì", level: "Nền tảng", order: 1,
    videoUrl: "",
    content: `## Công thức

| Thì | Khẳng định | Dùng khi |
|---|---|---|
| Quá khứ đơn | S + V2/ed | Hành động **đã kết thúc**, có **thời gian xác định** (yesterday, in 2010, last year, ago) |
| Hiện tại hoàn thành | S + have/has + V3/ed | Hành động **liên quan đến hiện tại**, không nói rõ thời gian, hoặc kéo dài đến nay (since, for, so far, recently) |

## Ví dụ trong IELTS

- Writing Task 1: *The number of tourists **rose** sharply **between 2000 and 2010**.* (khoảng thời gian trong quá khứ → quá khứ đơn)
- Writing Task 2: *Technology **has changed** the way people communicate.* (ảnh hưởng đến hiện tại)
- Speaking: *I **have lived** in Hanoi **for** ten years.* / *I **moved** here **in** 2015.*`,
    commonErrors: `- ❌ *I have visited Da Nang last summer.* → ✅ *I **visited** Da Nang last summer.* (có "last summer" thì dùng quá khứ đơn)
- ❌ *I live here since 2015.* → ✅ *I **have lived** here since 2015.*
- Quên **has** với chủ ngữ số ít: ❌ *The government have…* → ✅ *The government **has**…*`,
    exercises: `# Chọn đáp án đúng
MCQ | I ____ to London three times. | A. went; B. have been; C. was going | B | Không có thời gian cụ thể, kinh nghiệm tới hiện tại.
MCQ | She ____ her degree in 2019. | A. finished; B. has finished; C. finishes | A | "in 2019" là thời gian xác định trong quá khứ.
MCQ | The population of the city ____ since 1990. | A. doubled; B. has doubled; C. doubles | B | "since" → hiện tại hoàn thành.
MCQ | Sales ____ dramatically between 2005 and 2010. | A. have fallen; B. fell; C. has fallen | B | Khoảng thời gian đã kết thúc → quá khứ đơn.
# Điền dạng đúng của động từ trong ngoặc
GAP | I ____ (not see) him since last month. | | haven't seen/have not seen | since → HTHT phủ định.
GAP | They ____ (build) the bridge two years ago. | | built | "ago" → quá khứ đơn.
GAP | Technology ____ (change) our lives a lot recently. | | has changed | recently → HTHT.
# Sửa lỗi sai: viết lại cả câu cho đúng
REWRITE | I have met her yesterday. | | I met her yesterday | "yesterday" → quá khứ đơn.`,
  },
  {
    title: "Câu bị động (Passive voice)", topic: "Cấu trúc câu", level: "Nền tảng", order: 2,
    videoUrl: "",
    content: `## Công thức chung

**S + be (chia theo thì) + V3/ed (+ by O)**

| Thì | Bị động |
|---|---|
| Hiện tại đơn | am/is/are + V3 |
| Quá khứ đơn | was/were + V3 |
| Hiện tại hoàn thành | have/has been + V3 |
| Động từ khuyết thiếu | can/should/must + be + V3 |

## Dùng trong IELTS

- **Task 1 – Process**: *The leaves **are collected** and then **dried** in the sun.*
- **Task 2**: *More money **should be invested** in public transport.*
- Dùng bị động khi người làm hành động không quan trọng hoặc không rõ.`,
    commonErrors: `- Quên động từ **be**: ❌ *The rice harvested in autumn.* → ✅ *The rice **is harvested**…*
- Dùng bị động với nội động từ: ❌ *The accident was happened.* → ✅ *The accident **happened**.*`,
    exercises: `# Chọn đáp án đúng
MCQ | The grapes ____ by hand. | A. pick; B. are picked; C. are picking | B | Bị động hiện tại đơn.
MCQ | The museum ____ in 1998. | A. was opened; B. opened by; C. is opened | A | Quá khứ đơn bị động.
MCQ | Stricter laws should ____ to reduce pollution. | A. introduce; B. be introduced; C. introduced | B | should + be + V3.
# Chuyển sang câu bị động (điền phần còn thiếu)
GAP | People speak English all over the world. → English ____ all over the world. | | is spoken | Hiện tại đơn bị động.
GAP | They have built a new hospital. → A new hospital ____. | | has been built | HTHT bị động.
GAP | The government must reduce taxes. → Taxes ____ by the government. | | must be reduced |
REWRITE | The accident was happened at night. (sửa lỗi) | | The accident happened at night | happen là nội động từ, không có bị động.`,
  },
];

const READING_PASSAGE = `Green Roofs in Modern Cities

A. Over the past two decades, a growing number of cities have begun to encourage the construction of green roofs – roofs that are partly or completely covered with plants. Although the idea is not new, with examples dating back hundreds of years in northern Europe, modern green roofs use lightweight soil and special waterproof layers that make them suitable for large office buildings as well as homes.

B. Supporters argue that green roofs offer several environmental benefits. Plants absorb rainwater, which reduces the amount of water that flows into city drains during heavy storms. In addition, the layer of soil and vegetation acts as insulation, keeping buildings cooler in summer and warmer in winter. One study in Toronto estimated that widespread use of green roofs could lower the city's summer temperatures by up to two degrees.

C. However, green roofs are not without problems. The initial cost of installation can be up to twice that of a conventional roof, and the structure of older buildings often needs to be strengthened before a roof garden can be added. Maintenance is another concern: plants must be watered during dry periods and checked regularly for weeds.

D. Despite these challenges, several governments now offer financial support. In some German cities, building owners who install green roofs pay lower fees for rainwater drainage. Singapore has gone further, requiring that new developments replace any greenery lost during construction, often in the form of rooftop gardens. Experts predict that, as technology improves and costs fall, green roofs will become a standard feature of urban architecture.`;

const LISTENING_TRANSCRIPT = `Receptionist: Good morning, Riverside Sports Centre. How can I help you?
Caller: Hi, I'd like to join the swimming course for adults.
Receptionist: Certainly. Can I have your name, please?
Caller: Yes, it's Laura Bennett. That's B-E-N-N-E-T-T.
Receptionist: Thank you. And your phone number?
Caller: It's 0 7 9 4 6, 3 1 2, 5 8 8.
Receptionist: Great. The beginners' course runs on Tuesday evenings and starts on the 14th of March.
Caller: How long is each lesson?
Receptionist: Forty-five minutes. The whole course costs 60 pounds, but members only pay 48.
Caller: I'm not a member yet. Do I need to bring anything?
Receptionist: Just a swimming cap and a towel. Goggles are provided.
Caller: Perfect. And where should I go on the first day?
Receptionist: Please come to the main reception, next to the café, ten minutes early.`;

const TESTS = [
  {
    exam: "IELTS", title: "Reading mini: Green Roofs (T/F/NG + completion)", skill: "READING", kind: "PRACTICE", questionType: "True/False/Not Given, Sentence completion", timeLimit: 15,
    instructions: "Đọc bài và trả lời câu 1–10.",
    tips: "TFNG: gạch chân từ khóa trong câu hỏi, tìm đoạn chứa ý đó rồi so sánh. FALSE = trái ngược với bài; NOT GIVEN = bài không nhắc tới.\nSentence completion: chú ý giới hạn số từ và loại từ cần điền.",
    passage: READING_PASSAGE,
    questions: `# Questions 1–6: Do the following statements agree with the information in the passage? Write TRUE, FALSE or NOT GIVEN.
TFNG | Green roofs were first developed in the last twenty years. | | FALSE | Đoạn A: có ví dụ từ hàng trăm năm trước.
TFNG | Modern green roofs can be built on large office buildings. | | TRUE | Đoạn A: suitable for large office buildings.
TFNG | Green roofs help to reduce the pressure on city drains during storms. | | TRUE | Đoạn B: reduces the amount of water that flows into city drains.
TFNG | Toronto has already covered most of its buildings with green roofs. | | NOT GIVEN | Bài chỉ nói nghiên cứu ước tính, không nói Toronto đã làm.
TFNG | Installing a green roof is cheaper than installing a normal roof. | | FALSE | Đoạn C: up to twice the cost.
TFNG | Green roofs need no care once they are installed. | | FALSE | Đoạn C: must be watered and checked.
# Questions 7–10: Complete the sentences. Write NO MORE THAN TWO WORDS from the passage.
GAP | The soil and plants on a green roof work as ____, keeping buildings cool in summer. | | insulation | Đoạn B.
GAP | Older buildings may need to be ____ before a roof garden is added. | | strengthened | Đoạn C.
GAP | In some German cities, owners of green roofs pay lower ____ fees. | | drainage/rainwater drainage | Đoạn D.
GAP | Singapore requires new developments to replace lost ____. | | greenery | Đoạn D.`,
  },
  {
    exam: "IELTS", title: "Listening mini: Booking a swimming course (Section 1)", skill: "LISTENING", kind: "PRACTICE", questionType: "Form completion", timeLimit: 10,
    instructions: "Nghe đoạn hội thoại và hoàn thành form. Viết NO MORE THAN TWO WORDS AND/OR A NUMBER. (Chưa có file audio: bấm 'Nghe bằng giọng đọc máy'.)",
    tips: "Đọc trước form để đoán loại thông tin (tên, số, ngày, giá). Cẩn thận bẫy: người nói hay đưa 2 con số, đáp án thường là số sau.",
    passage: LISTENING_TRANSCRIPT,
    questions: `# Questions 1–7: Complete the form.
GAP | Surname: ____ | | Bennett |
GAP | Phone number: ____ | | 07946312588/07946 312 588 |
GAP | Day of lessons: ____ evenings | | Tuesday | 
GAP | Start date: ____ March | | 14th/14 |
GAP | Length of each lesson: ____ minutes | | 45/forty-five |
GAP | Price for non-members: £____ | | 60 | Bẫy: 48 là giá cho hội viên.
GAP | Bring a swimming cap and a ____ | | towel | Goggles được cung cấp.`,
  },
  {
    exam: "IELTS", title: "Writing Task 2: Online learning (Opinion)", skill: "WRITING", kind: "PRACTICE", questionType: "Task 2 - Opinion", timeLimit: 40,
    instructions: "Viết ít nhất 250 từ trong 40 phút.",
    tips: "Mở bài: paraphrase đề + nêu rõ quan điểm. 2 thân bài, mỗi đoạn 1 ý chính + giải thích + ví dụ. Kết bài nhắc lại quan điểm.",
    passage: `Some people believe that online courses will soon replace traditional classroom learning.\n\nTo what extent do you agree or disagree?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.`,
    sampleAnswer: `In recent years, online courses have become increasingly popular, leading some to predict that they will eventually replace traditional classrooms. Although digital learning offers clear advantages, I disagree that it will completely take the place of face-to-face education.\n\nOn the one hand, online courses provide flexibility and access that classrooms cannot match. Learners can study at their own pace, at any time and from any location, which is particularly valuable for working adults and people in remote areas. In addition, many online programmes are cheaper than conventional ones, allowing more people to acquire new skills.\n\nOn the other hand, classroom learning offers benefits that technology cannot easily reproduce. Teachers can notice immediately when students are confused and adjust their explanations, while learners develop social and teamwork skills by interacting with classmates. Young children in particular need the discipline and routine of a school environment, as many find it difficult to stay motivated in front of a screen for long periods.\n\nIn conclusion, while online courses will continue to grow and will play an important role in education, I believe they will complement rather than replace traditional classrooms, since human interaction remains essential to effective learning.`,
  },
  {
    exam: "IELTS", title: "Writing Task 1: Cinema visits (Table)", skill: "WRITING", kind: "PRACTICE", questionType: "Task 1 - Table", timeLimit: 20,
    instructions: "Viết ít nhất 150 từ trong 20 phút.",
    tips: "Overview là phần quan trọng nhất: nêu 2 xu hướng/điểm nổi bật chính, không nêu số liệu. Nhóm số liệu theo xu hướng, không liệt kê từng con số.",
    passage: `The table below shows the percentage of people of different age groups who went to the cinema at least once a month in one country in 2000, 2010 and 2020.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.\n\n| Age group | 2000 | 2010 | 2020 |\n| 15–24 | 62% | 55% | 41% |\n| 25–44 | 38% | 40% | 35% |\n| 45–64 | 20% | 26% | 30% |\n| 65+ | 9% | 14% | 22% |`,
  },
  {
    exam: "IELTS", title: "Speaking Part 1: Hometown & Studies", skill: "SPEAKING", kind: "PRACTICE", questionType: "Part 1",
    instructions: "Ghi âm câu trả lời cho các câu hỏi, mỗi câu 2–3 câu trả lời.",
    tips: "Trả lời trực tiếp + lý do + ví dụ ngắn. Không trả lời Yes/No cụt lủn.",
    passage: `1. Where is your hometown?\n2. What do you like most about it?\n3. Has your hometown changed much in recent years?\n4. Are you a student or do you work?\n5. What subject do you enjoy studying the most? Why?`,
  },
  {
    exam: "IELTS", title: "Speaking Part 2: Describe a skill you learned", skill: "SPEAKING", kind: "PRACTICE", questionType: "Part 2 - Cue card",
    instructions: "Bạn có 1 phút chuẩn bị và nói 1–2 phút.",
    tips: "Dùng 4 gạch đầu dòng làm dàn ý. Kể chuyện ở thì quá khứ, kết bằng cảm nghĩ của bạn.",
    passage: `Describe a useful skill you learned when you were a teenager.\n\nYou should say:\n• what the skill was\n• when and how you learned it\n• who helped you learn it\nand explain why this skill is useful to you.`,
  },
];


const GENERAL_TESTS = [
  {
    exam: "GENERAL", title: "Đọc hiểu: A day at the beach", skill: "READING", kind: "PRACTICE", questionType: "Trắc nghiệm, Đúng/Sai", timeLimit: 10,
    instructions: "Đọc đoạn văn và trả lời câu hỏi.",
    tips: "Đọc câu hỏi trước, gạch chân từ khóa, rồi tìm trong bài.",
    passage: `Last Saturday, Lan and her family went to the beach. They left home at 6 a.m. because the beach is two hours away by car. When they arrived, the weather was sunny and warm. Lan swam in the sea with her younger brother, Minh, while their parents sat under a big umbrella and read books.

At lunchtime, they ate fresh seafood at a small restaurant near the beach. Minh did not like the crab, so he had fried rice instead. In the afternoon, it started to rain, so the family went back to the car and drove home. Lan was tired but very happy. She wants to go to the beach again next month.`,
    questions: `# Chọn đáp án đúng
MCQ | How did the family travel to the beach? | A. by bus; B. by car; C. by train | B |
MCQ | What did the parents do in the morning? | A. They swam in the sea.; B. They read books.; C. They went fishing. | B |
MCQ | Why did they go home? | A. It started to rain.; B. Minh was sick.; C. The restaurant closed. | A |
# Đúng (TRUE) hay sai (FALSE)? Nếu bài không nói tới chọn NOT GIVEN.
TFNG | The beach is two hours from Lan's home. | | TRUE |
TFNG | Minh ate crab for lunch. | | FALSE | Minh không thích cua nên ăn cơm chiên.
TFNG | Lan's father is a teacher. | | NOT GIVEN | Bài không nói nghề của bố.
GAP | Lan wants to go to the beach again next ____. | | month |`,
  },
  {
    exam: "GENERAL", title: "Nghe hiểu: Ordering at a café", skill: "LISTENING", kind: "PRACTICE", questionType: "Điền từ", timeLimit: 8,
    instructions: "Nghe đoạn hội thoại và điền 1 từ hoặc 1 con số vào mỗi chỗ trống. (Bấm 'Nghe bằng giọng đọc máy')",
    tips: "Đọc trước các chỗ trống để biết cần nghe thông tin gì: món ăn, số lượng, giá tiền.",
    passage: `Waiter: Good afternoon. What would you like?
Customer: Hi. Can I have a cup of hot chocolate, please?
Waiter: Sure. Small or large?
Customer: Large, please. And one chocolate cake.
Waiter: I'm sorry, we don't have chocolate cake today. We have apple pie.
Customer: OK, an apple pie then.
Waiter: That's 7 dollars, please.
Customer: Here you are. Can I sit by the window?
Waiter: Of course. I'll bring your order in five minutes.`,
    questions: `# Điền vào chỗ trống
GAP | The customer orders a large hot ____. | | chocolate |
GAP | The café has no chocolate ____ today. | | cake |
GAP | The customer eats apple ____. | | pie |
GAP | The total price is ____ dollars. | | 7/seven |
GAP | The customer wants to sit by the ____. | | window |
GAP | The order will come in ____ minutes. | | 5/five |`,
  },
  {
    exam: "GENERAL", title: "Viết đoạn văn: My best friend", skill: "WRITING", kind: "PRACTICE", questionType: "Đoạn văn ngắn", timeLimit: 20,
    instructions: "Viết một đoạn văn khoảng 80–120 từ.",
    tips: "Gợi ý: tên bạn ấy là gì, quen nhau khi nào, bạn ấy trông như thế nào, tính cách, hai bạn thường làm gì cùng nhau.",
    passage: `Write a paragraph (80–120 words) about your best friend.

You can write about:
• his/her name and how you met
• what he/she looks like
• his/her personality
• what you often do together`,
    sampleAnswer: `My best friend is Hoa. We met in grade 6 when we sat next to each other in class. Hoa is quite tall and has long black hair and a big smile. She is kind, funny and very hard-working. When I have problems, she always listens to me and gives me good advice. At weekends, we often ride our bikes to the park or go to the library to read comics. Sometimes we cook together, but we are not very good cooks! I feel lucky to have a friend like Hoa, and I hope we will be friends forever.`,
  },
  {
    exam: "GENERAL", title: "Nói: My daily routine", skill: "SPEAKING", kind: "PRACTICE", questionType: "Nói 1 phút",
    instructions: "Nói khoảng 1 phút về một ngày bình thường của bạn.",
    tips: "Dùng thì hiện tại đơn và các từ nối: first, then, after that, finally.",
    passage: `Talk about your daily routine.

• What time do you get up?
• What do you do in the morning and afternoon?
• What do you do in the evening?
• What is your favourite time of the day? Why?`,
  },
];

const TEMPLATES = [
  "Mở bài rõ ràng, đã nêu được quan điểm. Tốt!",
  "Cần thêm câu Overview ở Task 1 – nêu 2 đặc điểm nổi bật nhất.",
  "Mỗi đoạn thân bài nên có 1 ý chính + giải thích + ví dụ cụ thể.",
  "Chú ý chia động từ theo chủ ngữ số ít/số nhiều.",
  "Dùng thêm câu phức (although, which, if...) để tăng điểm Grammar.",
  "Phát âm âm cuối (/s/, /t/, /d/) chưa rõ, luyện thêm shadowing.",
  "Trả lời nên mở rộng 2–3 câu: ý chính + lý do + ví dụ.",
];

// Đề nhiều part (dùng sections)
const SECTION_TESTS = [
  {
    exam: "GENERAL", title: "Đề từ vựng tổng hợp: Education & Environment", skill: "GENERAL", kind: "PRACTICE", questionType: "Từ vựng", timeLimit: 10,
    visibility: "PUBLIC", tags: ["Từ vựng"],
    instructions: "Đề tự do: ôn lại từ vựng 2 chủ đề, chấm tự động.",
    sections: [
      {
        id: "v1", title: "Phần 1: Chọn từ đúng",
        questionsText: `MCQ | Students who have finished university are called ____. | graduates;pupils;tutors;lecturers | A | graduate = người đã tốt nghiệp.
MCQ | Cutting down forests is called ____. | pollution;deforestation;recycling;erosion | B |
MCQ | A person who teaches at a university is a ____. | lecturer;principal;classmate;tutor | A |
MULTI | Which TWO words are about the environment? | curriculum; emissions; tuition; habitat | B,D | emissions = khí thải, habitat = môi trường sống`,
      },
      {
        id: "v2", title: "Phần 2: Điền từ",
        questionsText: `CLOZE | Complete the text. Use the words in the box. | A. renewable; B. tuition; C. scholarship; D. waste
Many students apply for a {C} because university {B} fees are high.
Cities should reduce plastic {D} and use more {A} energy.
END`,
      },
    ],
  },
  {
    exam: "GENERAL", title: "Ôn tập ngữ pháp tổng hợp: thì và bị động", skill: "GENERAL", kind: "PRACTICE", questionType: "Ngữ pháp tổng hợp",
    visibility: "PUBLIC", tags: ["Ngữ pháp"], grammarTitles: ["Hiện tại hoàn thành và Quá khứ đơn", "Câu bị động (Passive voice)"],
    sections: [
      {
        id: "m1", title: "Trộn 2 chủ điểm",
        questionsText: `MCQ | The bridge ____ in 1990. | built;was built;has built;has been built | B | Mốc quá khứ 1990 + bị động → was built.
MCQ | I ____ this film three times. | saw;have seen;am seeing;was seen | B | Kinh nghiệm đến hiện tại → hiện tại hoàn thành.
GAP | English ____ (speak) all over the world. | | is spoken | Bị động hiện tại đơn.
GAP | She ____ (not finish) her homework yet. | | hasn't finished/has not finished | "yet" → hiện tại hoàn thành.`,
      },
    ],
  },
  {
    exam: "GENERAL", title: "Kiểm tra đầu vào (ước tính band)", skill: "READING", kind: "MOCK", questionType: "Ngữ pháp, từ vựng, đọc hiểu", timeLimit: 15,
    isPlacement: true, visibility: "PUBLIC",
    instructions: "Làm hết 2 phần, không dùng từ điển. Kết quả dùng để ước tính band hiện tại của bạn.",
    sections: [
      {
        id: "p1", title: "Part 1: Ngữ pháp và từ vựng",
        questionsText: `MCQ | She ____ to school every day. | go;goes;going;gone | goes | Chủ ngữ số ít ở hiện tại đơn: thêm -s.
MCQ | I have lived here ____ 2019. | for;since;in;from | since | since + mốc thời gian.
MCQ | If it ____ tomorrow, we will stay at home. | rains;rained;will rain;would rain | rains | Câu điều kiện loại 1.
MCQ | The report ____ by the manager yesterday. | wrote;was written;has written;is writing | was written | Bị động quá khứ đơn.
MCQ | He is interested ____ learning languages. | on;at;in;for | in | interested in.
MCQ | This is the ____ book I have ever read. | good;better;best;most good | best | So sánh nhất.
MCQ | Can you ____ the meaning of this word? | explain;explaining;to explain;explained | explain | Sau động từ khuyết thiếu dùng V nguyên mẫu.
MCQ | A person who designs buildings is an ____. | architect;engineer;builder;designer | architect |
MCQ | The government should ____ more money in public transport. | spend;invest;pay;put | invest | invest in = đầu tư vào.
MCQ | Although he was tired, he ____ working. | kept on;gave up;put off;took off | kept on | keep on = tiếp tục.`,
      },
      {
        id: "p2", title: "Part 2: Đọc hiểu",
        passage: `Many cities around the world are trying to reduce traffic. One popular idea is the bike-sharing scheme. Users pay a small fee to borrow a bicycle from a station and return it to any other station in the city. Paris started one of the first large schemes in 2007, and today there are thousands of bikes available. Supporters say these schemes reduce pollution and help people stay healthy. However, some critics point out that bikes are often damaged or left in the wrong places, which costs the city money.`,
        questionsText: `TFNG | Users can return the bicycle to a different station. | | TRUE |
TFNG | Paris started the very first bike-sharing scheme in the world. | | NOT GIVEN | Bài chỉ nói "one of the first".
TFNG | Bike-sharing schemes are free to use. | | FALSE | Users pay a small fee.
MCQ | According to critics, what is a problem with these schemes? | They are too expensive for users;Bikes get damaged or misplaced;There are not enough stations;People do not like cycling | Bikes get damaged or misplaced |
GAP | Supporters say the schemes reduce ____ and help people stay healthy. | | pollution |`,
      },
    ],
  },
  {
    exam: "IELTS", title: "IELTS Writing full test (Task 1 + Task 2)", skill: "WRITING", kind: "MOCK", questionType: "Task 1 + Task 2", timeLimit: 60,
    visibility: "STUDENTS",
    instructions: "Làm cả 2 task trong 60 phút. Có thể viết trực tiếp, hoặc nộp file ảnh/Word, hoặc gắn link Google Docs.",
    sections: [
      {
        id: "t1", title: "Task 1",
        instructions: "You should spend about 20 minutes on this task. Write at least 150 words.",
        passage: "The chart below shows the percentage of households with internet access in three countries between 2000 and 2020.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.\n\n(2000: UK 25%, Vietnam 2%, Japan 35% · 2010: UK 73%, Vietnam 25%, Japan 80% · 2020: UK 96%, Vietnam 70%, Japan 92%)",
        sampleAnswer: "The chart compares the proportion of homes with internet access in the UK, Vietnam and Japan from 2000 to 2020. Overall, access rose sharply in all three countries, and Vietnam saw the most dramatic growth...",
      },
      {
        id: "t2", title: "Task 2",
        instructions: "You should spend about 40 minutes on this task. Write at least 250 words.",
        passage: "Some people think that children should start learning a foreign language at primary school rather than secondary school.\n\nDo the advantages of this outweigh the disadvantages?",
        sampleAnswer: "It is often argued that young learners should begin studying a foreign language in primary school. In my view, the benefits of this approach clearly outweigh the drawbacks...",
      },
    ],
  },
];

export async function seedSampleData(prisma: PrismaClient) {
  for (const v of VOCAB) {
    if (await prisma.vocabSet.findFirst({ where: { title: v.title } })) continue;
    await prisma.vocabSet.create({
      data: {
        title: v.title, topic: v.topic, level: v.level, exam: v.exam ?? "GENERAL", description: v.description,
        words: { create: v.words.map((w, i) => ({ word: w[0], ipa: w[1], pos: w[2], meaningVi: w[3], definition: w[4], example: w[5], collocations: w[6] || null, synonyms: w[7] || null, order: i })) },
      },
    });
  }
  const { parseQuestions } = await import("./questions");
  for (const g of GRAMMAR) {
    if (await prisma.grammarLesson.findFirst({ where: { title: g.title } })) continue;
    await prisma.grammarLesson.create({ data: { ...g, videoUrl: g.videoUrl || null, exercises: parseQuestions(g.exercises).questions as any } });
  }
  for (const t of [...GENERAL_TESTS, ...TESTS]) {
    if (await prisma.test.findFirst({ where: { title: t.title } })) continue;
    await prisma.test.create({ data: { ...(t as any), questions: parseQuestions((t as any).questions || "").questions as any } });
  }
  const { buildSections } = await import("./sections");
  for (const t of SECTION_TESTS) {
    if (await prisma.test.findFirst({ where: { title: t.title } })) continue;
    const { sections, all } = buildSections(t.sections as any);
    const first = sections[0];
    const { grammarTitles, ...rest } = t as any;
    const grammarIds = grammarTitles ? (await prisma.grammarLesson.findMany({ where: { title: { in: grammarTitles } }, select: { id: true } })).map((g) => g.id) : [];
    await prisma.test.create({ data: { ...rest, grammarIds, sections: sections as any, questions: all as any, passage: first.passage ?? null, published: true } });
  }
  // bộ đề mẫu 4 kỹ năng (gom 4 bài IELTS mẫu)
  if (!(await prisma.testSet.findFirst({ where: { title: "IELTS Mini Test – 4 kỹ năng" } }))) {
    const set = await prisma.testSet.create({ data: { title: "IELTS Mini Test – 4 kỹ năng", exam: "IELTS", kind: "MOCK", description: "Bộ đề mẫu: làm lần lượt Listening, Reading, Writing, Speaking." } });
    const titles = ["Listening mini: Booking a swimming course (Section 1)", "Reading mini: Green Roofs (T/F/NG + completion)", "Writing Task 2: Online learning (Opinion)", "Speaking Part 2: Describe a skill you learned"];
    for (const [i, title] of titles.entries()) {
      const t = await prisma.test.findFirst({ where: { title, setId: null } });
      if (t) await prisma.test.update({ where: { id: t.id }, data: { setId: set.id, setOrder: i, visibility: set.visibility } });
    }
  }
  if ((await prisma.commentTemplate.count()) === 0) await prisma.commentTemplate.createMany({ data: TEMPLATES.map((text) => ({ text })) });
}
