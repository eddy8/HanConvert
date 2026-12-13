// The same labels drive the static controls and their dynamic states.
export const studyCopy = {
  "zh-CN": {
    listen: "听读音", play: "笔顺动画", stop: "停止", save: "加入生字本", saved: "已收藏", remove: "移出生字本",
    notebook: "生字本", local: "仅保存在此浏览器，点字复习", practice: "生成字帖", sheet: "练这个字",
    share: "分享字卡", link: "复制链接", embed: "嵌入字卡", widget: "嵌入手写板", frameNote: "朗读可能使用在线语音服务。", shared: "已复制字卡链接", embedded: "已复制嵌入代码",
    meaning: "字义", gloss: "英文释义", words: "组词", sentence: "例句", open: "手写查字", voiceError: "无法朗读，请检查设备是否已安装普通话语音。",
    strokeError: "笔顺数据暂不可用，可重试或打开笔顺页。", full: "生字本已满。先移出一个字，再收藏新字。",
    temporary: "浏览器无法保存，刷新后生字本会丢失。", copyError: "复制失败，请手动复制下方内容。",
    note: "本地没有候选或选择远程识别时，笔画坐标会经本站转交第三方识别。朗读可能使用设备的在线语音服务。",
    card: "默认在浏览器中匹配笔画。没有本地候选或点击远程识别时，才发送笔画坐标。",
    privacy: "默认在本机识别。本地没有候选或主动选择远程识别时，当前字的笔画坐标会经本站转交第三方识别。播放笔顺时按字加载公开数据。朗读使用系统语音，在线语音可能将朗读内容发给语音服务商。",
    faq: ["手写查到的字怎么做成练习纸？", "选中汉字后点「练这个字」，或逐个加入生字本，再点「生成字帖」一起练习。生字本最多保存 40 个不同的字，清除浏览器数据也会清空生字本。分享字卡只包含当前字，不含笔迹或生字本。"],
    teacher: ["怎么把字卡或手写板放到教学网站？", "选字后打开「分享字卡」，选择「嵌入字卡」或「嵌入手写板」，将复制的代码粘贴到支持 iframe 的网页里。字卡展示所选的字，手写板让学生在网页内写字查询。嵌入版只在本地识别，不读取生字本。"],
    guide: "点「听读音」听普通话，点「笔顺动画」逐笔看写法。部分字还配有组词和例句，可点词语听读音。"
  },
  "zh-TW": {
    listen: "聽發音", play: "筆順動畫", stop: "停止", save: "加入生字簿", saved: "已收藏", remove: "移出生字簿",
    notebook: "生字簿", local: "只存在此瀏覽器，點字複習", practice: "製作練習紙", sheet: "練寫這個字",
    share: "分享字卡", link: "複製連結", embed: "嵌入字卡", widget: "嵌入手寫板", frameNote: "朗讀可能使用線上語音服務。", shared: "已複製字卡連結", embedded: "已複製嵌入碼",
    meaning: "字義", gloss: "英文釋義", words: "造詞", sentence: "例句", open: "手寫查字", voiceError: "無法朗讀，請確認裝置已安裝國語語音。",
    strokeError: "暫時無法載入筆順，請重試或開啟筆順頁。", full: "生字簿已滿，請先移出一個字。",
    temporary: "瀏覽器無法儲存，重新整理後生字簿會清空。", copyError: "複製失敗，請手動複製下方內容。",
    note: "本機找不到候選字或選擇遠端辨識時，本站會將筆畫座標轉交第三方辨識。朗讀可能使用裝置的線上語音服務。",
    card: "預設在瀏覽器內比對。只有本機沒有候選字或選擇遠端辨識時，才會傳送筆畫座標。",
    privacy: "預設在本機辨識。本機沒有候選字或選擇遠端辨識時，本站會將該字的筆畫座標轉交第三方辨識。播放筆順時會依字載入公開資料。朗讀使用系統語音，線上語音可能將朗讀內容傳給語音服務商。",
    faq: ["手寫查到的國字怎麼做成練習紙？", "選字後點「練寫這個字」，或先加入生字簿，再點「製作練習紙」一起練習。生字簿最多存 40 個不同的字，清除瀏覽器資料也會清空生字簿。分享字卡只會分享目前的字，不含筆跡和生字簿。"],
    teacher: ["教學網站可以嵌入字卡或手寫板嗎？", "選字後點「分享字卡」，再選「嵌入字卡」或「嵌入手寫板」。將程式碼貼到支援 iframe 的網頁，即可展示單字或讓學生手寫查字。嵌入版只在本機辨識，不讀取生字簿。"],
    guide: "點「聽發音」聽國語，點「筆順動畫」看寫法。部分國字另有造詞與例句，點選詞語即可聽發音。"
  },
  en: {
    listen: "Listen", play: "Play strokes", stop: "Stop", save: "Save character", saved: "Saved", remove: "Remove from saved characters",
    notebook: "Saved characters", local: "Stored in this browser. Tap a character to review it.", practice: "Make worksheet", sheet: "Practice writing",
    share: "Share card", link: "Copy link", embed: "Embed card", widget: "Embed writing pad", frameNote: "Speech may use an online voice.", shared: "Card link copied", embedded: "Embed code copied",
    meaning: "Meaning", gloss: "Meaning", words: "Words", sentence: "Example", open: "Draw a character", voiceError: "No audio. Check that a Mandarin voice is installed on your device.",
    strokeError: "Stroke data unavailable. Retry or open the stroke order page.", full: "Remove a saved character to make room for another.",
    temporary: "Storage unavailable. Saved characters will be lost on reload.", copyError: "Copy failed. Select and copy the text below.",
    note: "If local matching finds no candidates or you choose remote recognition, we forward stroke coordinates to a third party. Speech may use an online voice.",
    card: "Matching starts in your browser. Stroke coordinates are sent only if there are no local matches or you choose remote recognition.",
    privacy: "Recognition starts on your device. If there are no local matches or you request remote recognition, JianFan.app forwards the current character’s stroke coordinates to a third party. Playing an animation loads public stroke data for that character. Online voices may send the spoken text to your speech provider.",
    faq: ["How do I make a worksheet from handwritten characters?", "Choose Practice writing for one character, or save up to 40 different characters and choose Make worksheet. Clearing browser data removes your saved list. Shared cards include only the selected character, without handwriting or your list."],
    teacher: ["Can I add the writing pad to a class website?", "Select a character and open Share card. Choose Embed card for a single character or Embed writing pad for an interactive lookup. Paste the code into a page that allows iframes. Embedded recognition runs locally and cannot access your saved list."],
    guide: "Choose Listen to hear Mandarin or Play strokes to watch the character being written. Some characters also have example words and sentences. Tap a word to hear it."
  },
  ja: {
    listen: "発音を聞く", play: "筆順を再生", stop: "停止", save: "単語帳に追加", saved: "保存済み", remove: "単語帳から削除",
    notebook: "単語帳", local: "このブラウザーに保存。漢字を押すと復習できます。", practice: "練習プリントを作る", sheet: "この字を練習",
    share: "字カードを共有", link: "リンクをコピー", embed: "字カードを埋め込む", widget: "手書き欄を埋め込む", frameNote: "読み上げにはオンライン音声が使われる場合があります。", shared: "リンクをコピーしました", embedded: "埋め込みコードをコピーしました",
    meaning: "意味", gloss: "意味（英語）", words: "熟語", sentence: "例文", open: "手書きで検索", voiceError: "再生できません。端末の中国語音声の設定を確認してください。",
    strokeError: "筆順を読み込めません。再試行するか筆順ページを開いてください。", full: "単語帳がいっぱいです。先に1字削除してください。",
    temporary: "保存できません。再読み込みすると単語帳が消えます。", copyError: "下のテキストを手動でコピーしてください。",
    note: "候補がない場合やオンライン認識を選んだ場合は、筆画の座標を当サイト経由で外部の認識サービスに送ります。読み上げにはオンライン音声が使われる場合があります。",
    card: "まず端末内で照合します。候補がない場合やオンライン認識を選んだ場合にのみ、筆画の座標を送信します。",
    privacy: "通常は端末内で認識します。候補がない場合やオンライン認識を選んだ場合は、その字の筆画の座標を当サイト経由で外部の認識サービスに送ります。筆順再生時には該当する字の公開データを取得します。オンライン音声では読み上げる文字が音声サービスに送られることがあります。",
    faq: ["調べた漢字をまとめて練習できますか？", "「この字を練習」で1字ずつ、または単語帳の「練習プリントを作る」でまとめて練習できます。単語帳は最大40字で、ブラウザーのデータを消すと削除されます。共有する字カードには選んだ1字だけが含まれます。"],
    teacher: ["授業用のサイトに手書き欄を置けますか？", "漢字を選び、「字カードを共有」から「字カードを埋め込む」または「手書き欄を埋め込む」を選びます。コピーしたコードを iframe 対応のページに貼り付けてください。埋め込み版は端末内でのみ認識し、単語帳を読み込みません。"],
    guide: "「発音を聞く」で中国語の発音を、「筆順を再生」で書き方を確認できます。一部の漢字には熟語や例文もあります。熟語を押すと発音を聞けます。"
  },
  ko: {
    listen: "발음 듣기", play: "필순 재생", stop: "정지", save: "단어장에 추가", saved: "저장됨", remove: "단어장에서 삭제",
    notebook: "단어장", local: "이 브라우저에만 저장됩니다. 글자를 눌러 복습하세요.", practice: "연습장 만들기", sheet: "이 글자 연습",
    share: "글자 카드 공유", link: "링크 복사", embed: "글자 카드 삽입", widget: "필기판 삽입", frameNote: "발음 듣기는 온라인 음성을 사용할 수 있습니다.", shared: "카드 링크를 복사했습니다", embedded: "삽입 코드를 복사했습니다",
    meaning: "뜻", gloss: "영어 뜻", words: "단어", sentence: "예문", open: "손글씨로 찾기", voiceError: "재생할 수 없습니다. 기기에 중국어 음성이 설치되어 있는지 확인하세요.",
    strokeError: "필순을 불러오지 못했습니다. 다시 시도하거나 필순 페이지를 여세요.", full: "단어장이 가득 찼습니다. 먼저 한 글자를 삭제하세요.",
    temporary: "저장할 수 없습니다. 새로고침하면 단어장이 사라집니다.", copyError: "아래 내용을 직접 복사하세요.",
    note: "기기에서 후보를 찾지 못하거나 온라인 인식을 선택하면 획 좌표를 이 사이트를 통해 외부 인식 서비스로 보냅니다. 발음 듣기는 온라인 음성을 사용할 수 있습니다.",
    card: "먼저 브라우저에서 인식합니다. 후보가 없거나 온라인 인식을 선택할 때만 획 좌표를 전송합니다.",
    privacy: "기기에서 먼저 인식합니다. 후보가 없거나 온라인 인식을 선택하면 해당 글자의 획 좌표를 이 사이트를 통해 외부 인식 서비스로 보냅니다. 필순 재생 시 해당 글자의 공개 데이터를 불러옵니다. 온라인 음성은 읽을 내용을 음성 서비스에 보낼 수 있습니다.",
    faq: ["찾은 한자를 한꺼번에 연습할 수 있나요?", "‘이 글자 연습’으로 한 글자를 연습하거나 단어장에서 ‘연습장 만들기’를 누르세요. 서로 다른 글자를 최대 40자까지 저장할 수 있으며 브라우저 데이터를 지우면 단어장도 삭제됩니다. 공유 카드에는 선택한 한 글자만 포함됩니다."],
    teacher: ["수업용 사이트에 필기판을 넣을 수 있나요?", "한자를 고르고 ‘글자 카드 공유’에서 ‘글자 카드 삽입’ 또는 ‘필기판 삽입’을 누르세요. 복사한 코드를 iframe을 지원하는 페이지에 붙여 넣으면 됩니다. 삽입된 도구는 기기에서만 인식하며 단어장을 읽지 않습니다."],
    guide: "‘발음 듣기’로 중국어 발음을 듣고 ‘필순 재생’으로 쓰는 순서를 확인하세요. 일부 글자에는 단어와 예문이 있습니다. 단어를 누르면 발음을 들을 수 있습니다."
  }
};
