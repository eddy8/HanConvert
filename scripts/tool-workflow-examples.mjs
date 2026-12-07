// Short, reproducible tasks for the static tool introductions.
export const workflowExamples = {
  "chinese-handwriting-recognition": {
    "zh-CN": "试查一个字：点写字板下方的「木」示例，或自己写一横、一竖、一撇、一捺。从候选中选「木」，可以查到拼音 mù、部首「木」和 4 画，再打开笔顺动画核对写法。",
    "zh-TW": "試查一個字：點選手寫板下方的「木」範例，或自己寫一橫、一豎、一撇、一捺。從候選字選「木」，就能查到拼音 mù、部首「木」和 4 畫，再開啟筆順動畫確認寫法。",
    en: "Try looking up 木. Choose the 木 sample below the pad, or draw it yourself. Select 木 from the candidates to see its Pinyin (mù), radical (木) and four strokes, then open the stroke order animation.",
    ja: "試しに「木」を調べてみましょう。手書き欄の下の「木」のサンプルを選ぶか、自分で書きます。候補の「木」を選ぶと、中国語のピンイン mù、部首の木、4画を確認でき、筆順アニメーションにも進めます。",
    ko: "‘木’을 찾아보세요. 입력판 아래의 ‘木’ 예시를 누르거나 직접 써 보세요. 후보에서 ‘木’을 고르면 중국어 병음 mù, 부수 木, 4획을 확인할 수 있고 필순 애니메이션도 볼 수 있습니다."
  },
  "japanese-handwriting-recognition": {
    "zh-CN": "例如，在日文路牌上看到「木」，可以在写字板上写下这个字并选择候选「木」。结果会列出音读「モク」和训读「き」等读法。想查「木曜日」这样的词，可把整个词输入下方文本框，看平假名读音「もくようび」。",
    "zh-TW": "例如，在日文路牌上看到「木」，可以在手寫板上寫下這個字，再選候選字「木」。結果會列出音讀「モク」、訓讀「き」等讀法。想查「木曜日」這類詞語，可在下方文字欄輸入整個詞，查看平假名讀音「もくようび」。",
    en: "Try drawing 木 as if you saw it on a sign. Choose 木 to see readings such as モク (on’yomi) and き (kun’yomi). For a word such as 木曜日, enter the whole word in the text field to see its hiragana reading, もくようび.",
    ja: "たとえば「木」を手書きし、候補の「木」を選ぶと、音読み「モク」や訓読み「き」などを確認できます。「木曜日」のような熟語の読みを調べたいときは、下の入力欄に単語全体を入れると「もくようび」と表示されます。",
    ko: "예를 들어 ‘木’을 손으로 쓰고 후보에서 고르면 음독 ‘モク’와 훈독 ‘き’ 등을 확인할 수 있습니다. ‘木曜日’처럼 단어 전체의 읽기가 궁금하면 아래 입력란에 단어를 넣어 히라가나 ‘もくようび’를 확인하세요."
  },
  "han-character-worksheet": {
    "zh-CN": "拿课文里的「银行 行走」试一张。粘贴词语，取消「自动去除重复汉字」以保留两处「行」，并勾选拼音。预览里可以对照 háng 和 xíng。选 A4 和田字格，确认描红格数量后，用「打印 / 保存 PDF」输出。",
    "zh-TW": "用課文裡的「銀行 行走」做一張練習紙。貼上詞語，取消去除重複字以保留兩個「行」，再勾選拼音，就能在預覽中對照 háng 和 xíng。選擇 A4 和田字格，確認描紅格數量後即可列印或儲存成 PDF。",
    en: "Make a worksheet from 银行 行走. Paste the words, turn off duplicate removal to keep both instances of 行, and show Pinyin to compare háng and xíng. Choose a Tian Zi Ge grid and A4 or US Letter, set the tracing cells, then print or save as PDF.",
    ja: "たとえば授業で習った「春夏秋冬」を入力し、用紙をA4に設定します。なぞり書きのマス数を調整してプレビューを確認したら、印刷ボタンから練習プリントとして印刷したり、PDFで保存したりできます。",
    ko: "수업에서 본 ‘銀行 行走’로 연습지를 만들어 보세요. 두 ‘行’을 모두 남기려면 중복 제거를 끄고, 병음 표시를 켜서 háng과 xíng을 비교하세요. A4 용지와 따라 쓰기 칸 수를 정한 뒤 인쇄하거나 PDF로 저장할 수 있습니다."
  }
};

// Follow-up actions from related tools, including pages already visible in Google.
export const toolFollowUps = {
  "photo-chinese-character-recognition": {
    "zh-CN": ["从课本照片里识别出本课生字后，复制要练的词，贴到田字格字帖生成器，就能做成带拼音和描红的练习纸。", "田字格字帖生成器", "han-character-worksheet"],
    "zh-TW": ["辨識課本照片後，複製想練習的生字，貼到國字練習紙產生器，即可製作可列印的描紅練習紙。", "國字練習紙產生器", "han-character-worksheet"],
    en: ["After recognizing a textbook photo, copy the words you want to practise into the Chinese character worksheet maker to create a printable tracing sheet.", "Chinese character worksheet maker", "han-character-worksheet"],
    ja: ["中国語の教科書を読み取ったら、練習したい漢字をコピーして漢字練習プリント作成ツールに貼り付けると、なぞり書き用のプリントを作れます。", "漢字練習プリント作成ツール", "han-character-worksheet"],
    ko: ["중국어 교재 사진에서 글자를 추출했다면 연습할 단어를 복사해 한자 쓰기 연습지 만들기에 붙여 넣으세요. 따라 쓰기용 연습지를 인쇄할 수 있습니다.", "한자 쓰기 연습지 만들기", "han-character-worksheet"]
  },
  "japanese-stroke-order": {
    "zh-CN": ["如果书上只有字形，暂时打不出这个字，先用日文汉字手写识别找出候选字，再从结果打开它的笔顺。", "日文汉字手写识别", "japanese-handwriting-recognition"],
    "zh-TW": ["如果只在書上看到字形，暫時打不出這個字，先用日文漢字手寫辨識找到候選字，再從結果開啟筆順。", "日文漢字手寫辨識", "japanese-handwriting-recognition"],
    en: ["If you can see a kanji in a book but cannot type it, draw it in the Japanese handwriting lookup, select the matching character and open its stroke order.", "Japanese handwriting lookup", "japanese-handwriting-recognition"],
    ja: ["本で見かけた漢字が入力できないときは、漢字の手書き検索で字形から探し、候補を選んで書き順を開けます。", "漢字の手書き検索", "japanese-handwriting-recognition"],
    ko: ["책에서 본 일본 한자를 입력하기 어렵다면 일본 한자 손글씨 검색에서 글자를 직접 쓰고, 후보를 골라 필순을 확인하세요.", "일본 한자 손글씨 검색", "japanese-handwriting-recognition"]
  }
};
