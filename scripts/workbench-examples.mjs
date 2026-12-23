// The two columns use OpenCC s2tw and s2twp respectively. Keep source text in Simplified Chinese.
const terms = [
  ["软件", "軟件", "軟體"], ["鼠标", "鼠標", "滑鼠"], ["视频", "視頻", "影片"],
  ["打印机", "打印機", "印表機"], ["文件夹", "文件夾", "資料夾"]
];

const taiwan = {
  "zh-CN": ["台湾正体和台湾用词有什么区别？", "只转字形会保留原词。改用台湾用词，还会把“软件”换成“軟體”。", "简体原文", "只转字形", "同时转换用词", "只转台湾字形", "改用台湾用词", "用上方原文转换。原文为空时，试用这五个词。"],
  "zh-TW": ["「軟件」還是「軟體」？", "只轉字形會保留原來的說法。想把「鼠標」也換成「滑鼠」，請選「轉成台灣用語」。", "簡體原文", "只轉字形", "台灣用語", "只轉字形", "轉成台灣用語", "直接轉換上方的原文。還沒輸入文字時，會用這五個詞示範。"],
  en: ["Traditional characters or Taiwanese wording?", "Changing the script keeps the original word. For example, 软件 becomes 軟件. In Taiwan, 軟體 is more common.", "Simplified", "Script only", "Taiwan usage", "Change script only", "Use Taiwanese wording", "Convert the text above. If the input is empty, try these five words."],
  ja: ["台湾の字体と語彙の違い", "字体だけを変換すると「软件」は「軟件」になります。台湾で一般的な「軟體」にするには、語彙も変換します。", "簡体字", "字体のみ", "台湾の表現", "台湾の字体に変換", "台湾の語彙も反映", "上の入力欄の文章を変換します。空欄の場合は、表の5語で試せます。"],
  ko: ["대만식 글자와 어휘의 차이", "글자만 바꾸면 ‘软件’는 ‘軟件’이 됩니다. 대만에서 흔히 쓰는 ‘軟體’로 바꾸려면 어휘도 함께 변환하세요.", "간체자", "글자만 변환", "대만식 표현", "대만식 글자로 변환", "대만식 어휘도 변환", "위에 입력한 글을 변환합니다. 입력란이 비어 있으면 표에 있는 다섯 단어로 보여 드립니다."]
};

export function taiwanExamples(locale) {
  const [title, intro, source, script, vocab, simple, local, hint] = taiwan[locale];
  return `      <section class="usage-example" aria-labelledby="usageTitle">
        <div>
          <h2 id="usageTitle">${title}</h2>
          <p>${intro}</p>
          <div class="usage-actions">
            <button type="button" data-usage="s2tw" aria-describedby="usageHint">${simple}</button>
            <button type="button" data-usage="s2twp" aria-describedby="usageHint">${local}</button>
          </div>
          <p id="usageHint">${hint}</p>
        </div>
        <table aria-labelledby="usageTitle">
          <thead><tr><th scope="col">${source}</th><th scope="col">${script}</th><th scope="col">${vocab}</th></tr></thead>
          <tbody>
${terms.map(([a,b,c]) => `            <tr><th scope="row" lang="zh-Hans">${a}</th><td lang="zh-Hant">${b}</td><td lang="zh-Hant">${c}</td></tr>`).join("\n")}
          </tbody>
        </table>
      </section>`;
}

const pairs = [
  [["未", "wèi"], ["末", "mò"]],
  [["土", "tǔ"], ["士", "shì"]],
  [["日", "rì"], ["曰", "yuē"]]
];

const compare = {
  "zh-CN": ["形近字怎么分？", "点一个字，看示例笔画和本机识别出的候选字。上方的手写内容会保留。", "未的第二横长，末的第一横长。", "土的下横长，士的上横长。", "日通常较窄长，曰通常较扁宽。", "本机候选字", "暂时无法识别，仍可查看笔画。"],
  "zh-TW": ["這幾個字怎麼分？", "點選一個字，看看筆畫順序和裝置辨識出的候選字。上方的手寫內容會保留。", "「未」的第二橫較長，「末」的第一橫較長。", "「土」下橫較長，「士」上橫較長。", "「日」通常較修長，「曰」通常較扁寬。", "裝置辨識結果", "暫時無法辨識，仍可查看筆畫。"],
  en: ["How to tell similar characters apart", "Choose a character to replay its strokes and see the local recognizer’s suggestions. Your drawing stays on the pad.", "The longer horizontal stroke comes second in 未 and first in 末.", "The bottom stroke is longer in 土. The top one is longer in 士.", "日 is usually tall and narrow. 曰 is wider and flatter.", "Local matches", "Recognition is unavailable. You can still replay the strokes."],
  ja: ["似ている漢字の見分け方", "字を選ぶと書き順を再生し、端末で認識した候補を表示します。上の手書き欄はそのまま残ります。", "「未」は2本目の横画が長く、「末」は1本目が長くなります。", "「土」は下の横画が長く、「士」は上の横画が長い字です。", "「日」は縦長で、「曰」は横に広い形です。", "端末での認識候補", "現在は認識できません。書き順は再生できます。"],
  ko: ["모양이 비슷한 한자 구별하기", "글자를 누르면 획순과 기기에서 인식한 후보가 표시됩니다. 위에 쓴 글자는 그대로 남습니다.", "未는 두 번째 가로획이 길고 末은 첫 번째 가로획이 깁니다.", "土는 아래 가로획이 길고 士는 위 가로획이 깁니다.", "日은 보통 세로로 길고 曰은 가로로 넓습니다.", "기기에서 인식한 후보", "지금은 인식할 수 없습니다. 획순은 볼 수 있습니다."]
};

// Hand-drawn samples in the recognition pad's 256 × 256 coordinate system.
const trunk = [[[128, 26], [128, 224]], [[122, 110], [89, 156], [33, 201]], [[134, 110], [167, 153], [222, 200]]];
const box = (left, top, right, bottom) => [
  [[left, top], [left, bottom]], [[left, top], [right, top], [right, bottom]],
  [[left, 128], [right - 12, 128]], [[left, bottom], [right, bottom]]
];
const strokes = {
  未: [[[69, 60], [187, 60]], [[31, 106], [225, 106]], ...trunk],
  末: [[[30, 60], [226, 60]], [[65, 106], [191, 106]], ...trunk],
  土: [[[66, 95], [190, 95]], [[128, 36], [128, 203]], [[28, 204], [228, 204]]],
  士: [[[27, 94], [229, 94]], [[128, 36], [128, 204]], [[65, 204], [191, 204]]],
  日: box(67, 29, 189, 222), 曰: box(27, 62, 229, 196)
};

export function handwritingExamples(locale) {
  const [title, intro, ...labels] = compare[locale];
  return `      <section class="glyph-examples" aria-labelledby="glyphTitle">
        <h2 id="glyphTitle">${title}</h2>
        <p>${intro}</p>
        <div class="glyph-pairs">
${pairs.map((pair, i) => `          <div class="glyph-pair" data-error="${labels[4]}">
            <div class="glyph-choices">${pair.map(([char, reading]) =>
    `<button type="button" data-glyph="${char}" aria-pressed="false"><svg viewBox="0 0 256 256" aria-hidden="true">${strokes[char].map(points => `<polyline points="${points.join(" ")}" pathLength="1"/>`).join("")}</svg><span lang="zh">${char} ${reading}</span></button>`).join("")}</div>
            <p>${labels[i]}</p>
            <p class="glyph-result" hidden>${labels[3]} <output></output></p>
          </div>`).join("\n")}
        </div>
      </section>`;
}
