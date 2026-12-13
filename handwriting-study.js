(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.HandwritingStudy = api;
})(globalThis, function () {
  "use strict";

  const LIMIT = 40;
  const STORAGE_KEY = "jianfan-handwriting-book-v1";
  const single = (value) => /^\p{Unified_Ideograph}$/u.test(value || "");
  const preferred = {
    木: ["木头", "树木", "木材"], 中: ["中国", "中间", "中学"], 行: ["银行", "行走", "旅行"],
    人: ["大人", "人们", "家人"], 大: ["大学", "大家", "大人"], 长: ["长大", "长江", "长度"],
    長: ["长大", "长江", "长度"], 重: ["重要", "重新"], 好: ["你好", "爱好"], 乐: ["快乐", "音乐"],
    樂: ["快乐", "音乐"], 学: ["学生", "学校", "学习"], 學: ["学生", "学校", "学习"]
  };

  // Short usage notes for common starter characters. Other entries use the
  // existing dictionary's English gloss, explicitly labelled in the UI.
  const meanings = [
    ["木", "树，也指木料", "樹，也指木材", "木、木材", "나무, 목재"],
    ["人", "人类，也指个人", "人類，也指個人", "人、人間", "사람"],
    ["大", "大小、数量或程度超过一般", "大小、數量或程度超過一般", "大きい", "크다"],
    ["中", "中间；也指击中", "中間；也指擊中", "中、真ん中、当たる", "가운데, 맞히다"],
    ["行", "走、可以（xíng）；行业、行列（háng）", "走、可以（xíng）；行業、行列（háng）", "行く、よい、行、業種", "가다, 괜찮다, 줄, 업종"],
    ["好", "优良（hǎo）；喜爱（hào）", "優良（hǎo）；喜愛（hào）", "よい、好む", "좋다, 좋아하다"],
    ["汉漢", "汉族，也用于指汉语", "漢族，也用於指漢語", "漢民族、中国語", "한족, 중국어"],
    ["字", "记录语言的符号", "記錄語言的符號", "文字", "글자"],
    ["学學", "学习，也指学问", "學習，也指學問", "学ぶ、学問", "배우다, 학문"],
    ["国國", "国家", "國家", "国", "나라"],
    ["生", "出生、生长，也指学生", "出生、生長，也指學生", "生まれる、生徒", "태어나다, 학생"],
    ["明", "光亮、清楚，也指下一天或下一年", "光亮、清楚，也指下一天或下一年", "明るい、はっきりした", "밝다, 분명하다"],
    ["日", "太阳，也指一天", "太陽，也指一天", "太陽、日", "해, 날"],
    ["月", "月亮，也指月份", "月亮，也指月份", "月、ひと月", "달"],
    ["水", "无色透明的液体，也指河流等", "無色透明的液體，也指河流等", "水", "물"],
    ["火", "燃烧时发出的光和热", "燃燒時發出的光和熱", "火", "불"],
    ["山", "地面高起的部分", "地面高起的部分", "山", "산"],
    ["林", "成片的树木", "成片的樹木", "林", "숲"],
    ["森", "树木多而密", "樹木多而密", "木が生い茂る", "나무가 빽빽하다"],
    ["口", "嘴，也指出入口", "嘴，也指出入口", "口、出入り口", "입, 출입구"],
    ["手", "手腕以下的部分，也指擅长某事的人", "手腕以下的部分，也指擅長某事的人", "手、名人", "손, 솜씨가 좋은 사람"],
    ["心", "心脏，也指想法、感情", "心臟，也指想法、感情", "心、気持ち", "마음, 심장"],
    ["爱愛", "喜爱、珍惜", "喜愛、珍惜", "愛する、好む", "사랑하다, 좋아하다"],
    ["天", "天空，也指一日", "天空，也指一日", "空、一日", "하늘, 하루"],
    ["小", "体积、数量或程度低于一般", "體積、數量或程度低於一般", "小さい", "작다"],
    ["长長", "距离远（cháng）；成长（zhǎng）", "距離遠（cháng）；成長（zhǎng）", "長い、成長する", "길다, 자라다"],
    ["重", "分量大（zhòng）；再一次（chóng）", "分量大（zhòng）；再一次（chóng）", "重い、再び", "무겁다, 다시"],
    ["乐樂", "快乐（lè）；音乐（yuè）", "快樂（lè）；音樂（yuè）", "楽しい、音楽", "즐겁다, 음악"],
    ["书書", "书籍，也指书写", "書籍，也指書寫", "本、書く", "책, 쓰다"],
    ["写寫", "用笔等记录文字", "用筆等記錄文字", "書く", "쓰다"],
    ["一", "最小的正整数，也指全部", "最小的正整數，也指全部", "一つ、すべて", "하나, 전부"],
    ["二", "一加一的和", "一加一的和", "二つ", "둘"],
    ["三", "二加一的和", "二加一的和", "三つ", "셋"],
    ["十", "九加一的和", "九加一的和", "十", "열"],
    ["田", "种植庄稼的土地", "種植莊稼的土地", "田畑", "밭"],
    ["王", "君主，也用作姓氏", "君主，也用作姓氏", "王、姓の一つ", "임금, 성씨"],
    ["犬", "狗", "狗", "犬", "개"],
    ["太", "程度过高，也表示非常", "程度過高，也表示非常", "あまりに、とても", "지나치게, 매우"],
    ["本", "根本，也用来计数书籍", "根本，也用來計算書籍", "根本、本を数える単位", "근본, 책을 세는 단위"],
    ["末", "最后、尽头", "最後、盡頭", "終わり、末", "끝"],
    ["未", "还没有", "還沒有", "まだ〜ない", "아직 아니다"],
    ["不", "表示否定", "表示否定", "否定を表す", "부정을 나타냄"],
    ["我", "说话人自称", "說話人自稱", "私", "나"],
    ["你", "称呼对方", "稱呼對方", "あなた", "너, 당신"],
    ["家", "家庭、住所", "家庭、住所", "家、家族", "집, 가족"],
    ["年", "地球绕太阳一周的时间", "地球繞太陽一周的時間", "年", "해, 년"],
    ["龙龍", "传说中的神异动物", "傳說中的神異動物", "竜", "용"],
    ["马馬", "一种善跑的家畜", "一種善跑的家畜", "馬", "말"],
    ["永", "长久、久远", "長久、久遠", "永く、いつまでも", "오래, 영원히"]
  ];

  const sentences = [
    ["这张桌子是用木头做的。", "這張桌子是用木頭做的。"],
    ["公园里有很多人。", "公園裡有很多人。"],
    ["大象的鼻子很长。", "大象的鼻子很長。"],
    ["她正在学中文。", "她正在學中文。"],
    ["银行门口有一条人行道。", "銀行門口有一條人行道。"],
    ["今天天气真好。", "今天天氣真好。"],
    ["我会用汉字写自己的名字。", "我會用漢字寫自己的名字。"],
    ["他是中国留学生。", "他是中國留學生。"],
    ["明天是星期日。", "明天是星期日。"],
    ["今晚的月亮又圆又亮。", "今晚的月亮又圓又亮。"],
    ["请给我一杯水。", "請給我一杯水。"],
    ["山下有一片森林。"],
    ["天冷了，我们生火取暖。", "天冷了，我們生火取暖。"],
    ["吃饭前要洗手。", "吃飯前要洗手。"],
    ["收到你的信，我很开心。", "收到你的信，我很開心。"],
    ["妹妹爱听音乐。", "妹妹愛聽音樂。"],
    ["这本书太重了。", "這本書太重了。"],
    ["田里有三匹小马。", "田裡有三匹小馬。"],
    ["王老师家有两只小狗。", "王老師家有兩隻小狗。"],
    ["我家有一只导盲犬。", "我家有一隻導盲犬。"],
    ["我们周末去看龙舟比赛。", "我們週末去看龍舟比賽。"],
    ["未来的事谁也不知道。", "未來的事誰也不知道。"],
    ["春节在一月或二月。", "春節在一月或二月。"],
    ["他今年十岁。", "他今年十歲。"],
    ["我永远记得那一天。", "我永遠記得那一天。"]
  ];

  function localMeaning(character, locale) {
    const column = { "zh-CN": 1, "zh-TW": 2, ja: 3, ko: 4 }[locale];
    return column && meanings.find(([forms]) => forms.includes(character))?.[column];
  }

  function sampleSentence(character, traditional) {
    for (const [simple, complex = simple] of sentences) {
      if (complex.includes(character) && (traditional || !simple.includes(character))) return complex;
      if (simple.includes(character)) return simple;
    }
    return "";
  }

  function parseWords(text) {
    const index = new Map();
    for (const line of text.trim().split("\n")) {
      const [simplified, traditional, pinyin] = line.split("\t");
      if (!pinyin) continue;
      for (const c of new Set(simplified + traditional)) {
        if (!index.has(c)) index.set(c, []);
        index.get(c).push({ simplified, traditional, pinyin });
      }
    }
    return index;
  }

  function examples(index, character, traditional) {
    const words = index.get(character) || [];
    const first = (preferred[character] || []).map((word) => words.find((item) => item.simplified === word)).filter(Boolean);
    const result = new Map();
    for (const entry of [...first, ...words]) {
      const useTraditional = entry.traditional.includes(character) && (traditional || !entry.simplified.includes(character));
      const word = useTraditional ? entry.traditional : entry.simplified;
      result.set(word, entry.pinyin);
      if (result.size === 3) break;
    }
    return [...result];
  }

  function readBook(value) {
    return [...new Set(Array.from(value || "").filter(single))].slice(0, LIMIT);
  }

  function cardCharacter(hash) {
    const value = new URLSearchParams(hash.slice(1)).get("card");
    return single(value) ? value : "";
  }

  function mandarinVoice(voices, traditional) {
    const rank = (v) => (v.localService ? 0 : 2) + (v.lang.match(traditional ? /TW|Hant/i : /CN|Hans/i) ? 0 : 1);
    return voices.filter((v) => /^(zh|cmn)([-_]|$)/i.test(v.lang) && !/hk|yue|mo|wuu|nan/i.test(v.lang))
      .sort((a, b) => rank(a) - rank(b))[0];
  }

  let library;
  function loadWriter() {
    if (!library) {
      library = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://cdn.jsdmirror.cn/npm/hanzi-writer@3.7.3/dist/hanzi-writer.min.js";
        script.integrity = "sha384-xd6VpwMU5AxPFzG/nyhXrW70SSR2usiUNV8RrA0wlOjYlCrZyzZC6JiR/mT51pm2";
        script.crossOrigin = "anonymous";
        script.onload = () => window.HanziWriter?.create ? resolve(window.HanziWriter) : reject();
        script.onerror = () => reject();
        document.head.append(script);
      }).catch((error) => {
        library = null;
        throw error;
      });
    }
    return library;
  }

  function create({ locale, labels, openCharacter }) {
    const el = (id) => document.getElementById("study" + id);
    const result = document.getElementById("handwritingResult");
    const glyph = document.getElementById("handwritingResultCharacter");
    const jump = el("Jump");
    const traditional = locale === "zh-TW";
    const framed = window.self !== window.top;
    const embedded = framed && Boolean(cardCharacter(location.hash));
    const widget = framed && location.hash === "#write";
    const speech = window.SpeechSynthesisUtterance && window.speechSynthesis;
    const sheet = el("Sheet").href;
    const base = el("Open").href;
    const note = (text) => { el("Message").textContent = text; };
    let current = "";
    let book = [];
    let words;
    let voiceRun;
    let animation;
    let wordRequest = 0;

    function stopVoice() {
      if (!voiceRun) return;
      voiceRun.button.setAttribute("aria-pressed", "false");
      voiceRun = null;
      speech.cancel();
    }

    function speak(button, text) {
      const toggle = voiceRun?.button === button;
      stopVoice();
      if (toggle) return;
      note("");
      try {
        const voices = speech.getVoices();
        const voice = mandarinVoice(voices, traditional);
        if (voices.length && !voice) return note(labels.voiceError);
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = voice?.lang || (traditional ? "zh-TW" : "zh-CN");
        if (voice) utterance.voice = voice;
        utterance.rate = 0.86;
        voiceRun = { utterance, button };
        button.setAttribute("aria-pressed", "true");
        utterance.onend = utterance.onerror = (event) => {
          if (utterance !== voiceRun?.utterance) return;
          voiceRun = null;
          button.setAttribute("aria-pressed", "false");
          if (event.error) note(labels.voiceError);
        };
        speech.speak(utterance);
      } catch {
        stopVoice();
        note(labels.voiceError);
      }
    }

    function stopAnimation() {
      animation?.controller.abort();
      animation?.writer?.pauseAnimation();
      animation = null;
      el("Animation").replaceChildren();
      el("Animation").hidden = true;
      glyph.hidden = false;
      el("Play").querySelector("span").textContent = labels.play;
      el("Play").setAttribute("aria-pressed", "false");
    }

    async function play() {
      if (animation) return stopAnimation();
      stopAnimation();
      note("");
      const run = { controller: new AbortController() };
      animation = run;
      el("Play").querySelector("span").textContent = labels.stop;
      el("Play").setAttribute("aria-pressed", "true");
      const timeout = setTimeout(() => {
        if (animation !== run) return;
        stopAnimation();
        note(labels.strokeError);
      }, 12000);
      try {
        const request = fetch(`https://cdn.jsdmirror.cn/npm/hanzi-writer-data@2.0.1/${encodeURIComponent(current)}.json`,
          { signal: run.controller.signal, referrerPolicy: "no-referrer" });
        const [Writer, data] = await Promise.all([loadWriter(), request.then((r) => r.ok ? r.json() : null)]);
        if (run !== animation) return;
        if (!data?.strokes?.length) throw new Error("No stroke data");
        clearTimeout(timeout);
        const target = el("Animation");
        target.hidden = false;
        glyph.hidden = true;
        run.writer = Writer.create(target, current, {
          width: 160, height: 160, padding: 10, charDataLoader: () => data,
          strokeColor: "#102822", outlineColor: "#cfdfda", showCharacter: false,
          strokeAnimationSpeed: 1.2, delayBetweenStrokes: 240
        });
        await run.writer.animateCharacter();
        if (animation === run) {
          animation = null;
          el("Play").querySelector("span").textContent = labels.play;
          el("Play").setAttribute("aria-pressed", "false");
        }
      } catch {
        if (run === animation) {
          stopAnimation();
          note(labels.strokeError);
        }
      } finally {
        clearTimeout(timeout);
      }
    }

    function updateSave() {
      const saved = book.includes(current);
      el("Save").setAttribute("aria-pressed", String(saved));
      el("Save").querySelector("span").textContent = saved ? labels.saved : labels.save;
      el("Save").title = saved ? labels.remove : labels.save;
      el("Save").setAttribute("aria-label", saved ? labels.remove : labels.save);
    }

    const worksheet = (chars) => sheet + "?strokes=0#practice=" + encodeURIComponent(chars);
    function renderBook() {
      updateSave();
      el("Book").hidden = !book.length;
      el("Count").textContent = book.length + " / " + LIMIT;
      el("Practice").href = worksheet(book.join(""));
      el("List").replaceChildren(...book.map((c) => {
        const button = document.createElement("button");
        button.type = "button";
        button.lang = "zh";
        button.textContent = c;
        button.addEventListener("click", () => openCharacter(c));
        return button;
      }));
    }

    function toggleSaved() {
      note("");
      if (book.includes(current)) book = book.filter((ch) => ch !== current);
      else if (book.length < LIMIT) book.push(current);
      else return note(labels.full);
      try {
        localStorage.setItem(STORAGE_KEY, book.join(""));
      } catch {
        el("Storage").textContent = labels.temporary;
        note(labels.temporary);
      }
      renderBook();
    }

    function cardUrl() {
      return base + "#card=" + encodeURIComponent(current);
    }

    async function copyCard(kind) {
      const embed = kind !== "link";
      const pad = kind === "widget";
      const url = pad ? base + "#write" : cardUrl();
      const value = embed
        ? `<iframe title="JianFan.app · ${pad ? labels.open : current}" src="${url}" width="100%" height="${pad ? 800 : 590}" loading="lazy" referrerpolicy="no-referrer"></iframe>`
        : cardUrl();
      const input = el("ShareText");
      input.value = value;
      try {
        await navigator.clipboard.writeText(value);
        if (input.value === value) note(embed ? labels.embedded : labels.shared);
      } catch {
        if (input.value !== value) return;
        input.select();
        note(labels.copyError);
      }
    }

    function showShare(open) {
      el("SharePanel").hidden = !open;
      el("Share").setAttribute("aria-expanded", String(open));
      el("ShareText").value = open ? cardUrl() : "";
    }

    function renderExample(id, entries) {
      const row = el(id);
      row.hidden = !entries.length;
      const content = row.querySelector("div");
      content.replaceChildren();
      for (const [text, pinyin] of entries) {
        const item = document.createElement(speech ? "button" : "span");
        item.textContent = text;
        if (pinyin) {
          const reading = document.createElement("small");
          reading.textContent = pinyin;
          item.append(reading);
        }
        if (speech) {
          item.type = "button";
          item.setAttribute("aria-label", labels.listen + " · " + text + " " + (pinyin || ""));
          item.addEventListener("click", () => speak(item, text));
        }
        content.append(item);
      }
      row.parentElement.hidden = el("Words").hidden && el("Sentence").hidden;
    }

    async function showWords(character) {
      const id = ++wordRequest;
      words ||= fetch("/data/handwriting-words.tsv").then((response) => {
        if (!response.ok) throw new Error("Word examples unavailable");
        return response.text();
      }).then(parseWords).catch(() => { words = null; });
      const index = await words;
      if (index && wordRequest === id && current === character) renderExample("Words", examples(index, character, traditional));
    }

    function reset() {
      current = "";
      jump.hidden = true;
      stopAnimation();
      stopVoice();
      showShare(false);
      note("");
      el("Definition").hidden = true;
      renderExample("Words", []);
      renderExample("Sentence", []);
    }

    function select(character, readings) {
      reset();
      current = character;
      jump.querySelector("strong").textContent = [character, readings].filter(Boolean).join(" · ");
      jump.hidden = false;
      updateSave();
      el("Sheet").href = worksheet(character);
      el("Open").href = cardUrl();
      const sentence = sampleSentence(character, traditional);
      if (sentence) renderExample("Sentence", [[sentence]]);
      showWords(character);
    }

    function define(record) {
      const definition = localMeaning(current, locale);
      const meaning = definition || record?.g;
      el("Definition").hidden = !meaning;
      el("Definition").querySelector("dt").textContent = definition ? labels.meaning : labels.gloss;
      const dd = document.getElementById("handwritingResultMeaning");
      dd.textContent = meaning || "";
      dd.lang = definition ? locale : "en";
    }

    function focusCard() {
      result.scrollIntoView({ block: "start", behavior: "instant" });
      result.querySelector("h3").focus({ preventScroll: true });
    }

    jump.addEventListener("click", focusCard);
    el("Listen").hidden = !speech;
    el("Listen").addEventListener("click", () => speak(el("Listen"), current));
    el("Play").addEventListener("click", play);
    window.addEventListener("pagehide", () => { stopAnimation(); stopVoice(); });
    if (embedded || widget) {
      document.body.classList.add("study-embedded");
      el("FrameNote").hidden = false;
      el("Open").hidden = false;
      if (embedded) document.body.replaceChildren(result);
      else {
        document.body.classList.add("study-widget");
        document.body.replaceChildren(document.querySelector(".handwriting-tool"));
      }
    } else {
      try { book = readBook(localStorage.getItem(STORAGE_KEY)); } catch { book = []; }
      renderBook();
      window.addEventListener("storage", (event) => {
        if (event.key === STORAGE_KEY || event.key === null) {
          book = readBook(event.newValue);
          renderBook();
        }
      });
      el("Save").addEventListener("click", toggleSaved);
      el("Share").addEventListener("click", () => showShare(el("SharePanel").hidden));
      el("Link").addEventListener("click", () => copyCard("link"));
      el("Embed").addEventListener("click", () => copyCard("card"));
      el("Widget").addEventListener("click", () => copyCard("widget"));
    }
    return { select, reset, define, embedded, focusCard };
  }

  return { create, parseWords, examples, readBook, cardCharacter, mandarinVoice, sampleSentence, localMeaning };
});
