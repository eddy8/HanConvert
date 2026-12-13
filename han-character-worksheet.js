(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.HanCharacterWorksheetCore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const MAX_CHARACTERS = 40;
  const GRID_STYLES = new Set(["tian", "mi", "square"]);
  const PAPER_SIZES = new Set(["a4", "letter"]);
  const HAN_PATTERN = /^\p{Script=Han}$/u;

  function clampInteger(value, minimum, maximum, fallback) {
    const parsed = Number.parseInt(value, 10);
    return Math.min(maximum, Math.max(minimum, Number.isFinite(parsed) ? parsed : fallback));
  }

  function clampNumber(value, minimum, maximum, fallback) {
    const parsed = Number(value);
    return Math.min(maximum, Math.max(minimum, Number.isFinite(parsed) ? parsed : fallback));
  }

  function normalizeReadings(value) {
    const values = Array.isArray(value) ? value.flat(Infinity) : [value];
    return [...new Set(
      values
        .flatMap((item) => String(item || "").trim().split(/\s+/u))
        .filter(Boolean)
    )];
  }

  function buildCharacterEntries(value, options = {}) {
    const dedupe = options.dedupe !== false;
    const limit = clampInteger(options.limit, 1, MAX_CHARACTERS, MAX_CHARACTERS);
    const contextualReadings = Array.isArray(options.contextualReadings)
      ? options.contextualReadings
      : [];
    const entries = [];
    const byCharacter = new Map();
    let hanIndex = 0;

    for (const character of Array.from(String(value || ""))) {
      if (!HAN_PATTERN.test(character)) continue;
      const readings = normalizeReadings(contextualReadings[hanIndex]);
      hanIndex += 1;

      if (!dedupe) {
        if (entries.length >= limit) break;
        entries.push({ character, readings });
        continue;
      }

      const existing = byCharacter.get(character);
      if (existing) {
        for (const reading of readings) {
          if (!existing.readings.includes(reading)) existing.readings.push(reading);
        }
        continue;
      }
      if (entries.length >= limit) continue;
      const entry = { character, readings };
      byCharacter.set(character, entry);
      entries.push(entry);
    }
    return entries;
  }

  function extractHanCharacters(value, options = {}) {
    return buildCharacterEntries(value, options).map((entry) => entry.character);
  }

  function getContextualReadings(value, pinyinFn, polyphonicFn) {
    const source = String(value || "");
    const characters = Array.from(source).filter((character) => HAN_PATTERN.test(character));
    if (!characters.length) return [];

    if (characters.length === 1 && typeof polyphonicFn === "function") {
      try {
        const readings = normalizeReadings(
          polyphonicFn(characters[0], {
            type: "array",
            toneType: "symbol",
            traditional: true
          })
        );
        if (readings.length) return [readings];
      } catch {
        // Fall through to the normal Pinyin resolver.
      }
    }

    if (typeof pinyinFn !== "function") return [];
    try {
      const items = pinyinFn(source, {
        type: "all",
        toneType: "symbol",
        traditional: true,
        nonZh: "consecutive"
      });
      if (!Array.isArray(items)) return [];
      const readings = [];
      for (const item of items) {
        const itemCharacters = Array.from(String(item?.origin || ""));
        const itemReadings = normalizeReadings(item?.pinyin || item?.result);
        let readingIndex = 0;
        for (const character of itemCharacters) {
          if (!HAN_PATTERN.test(character)) continue;
          readings.push(itemReadings[readingIndex] ? [itemReadings[readingIndex]] : []);
          readingIndex += 1;
        }
      }
      return readings.length === characters.length ? readings : [];
    } catch {
      return [];
    }
  }

  function normalizeSettings(settings = {}) {
    const columns = clampInteger(settings.columns, 6, 12, 10);
    return {
      paperSize: PAPER_SIZES.has(settings.paperSize) ? settings.paperSize : "a4",
      gridStyle: GRID_STYLES.has(settings.gridStyle) ? settings.gridStyle : "tian",
      columns,
      rowsPerCharacter: clampInteger(settings.rowsPerCharacter, 1, 3, 2),
      traceCells: clampInteger(settings.traceCells, 0, columns - 1, 3),
      traceOpacity: clampNumber(settings.traceOpacity, 0.08, 0.5, 0.2),
      dedupe: settings.dedupe !== false,
      showPinyin: settings.showPinyin !== false,
      showStrokeOrder: settings.showStrokeOrder !== false
    };
  }

  // Layout model in CSS pixels at the widest preview width (760px, print is wider still), measured from the rendered sheet.
  const SHEET_WIDTH = 760;
  const SHEET_RATIOS = { a4: 297 / 210, letter: 11 / 8.5 };
  const SHEET_CONTENT_WIDTH = SHEET_WIDTH * (1 - 0.104);
  const SHEET_FIXED_HEIGHT = 109; // header, footer and vertical padding
  const CONTENT_PADDING_TOP = 10;
  const BLOCK_GAP = 12;
  const HEADING_HEIGHT = 27;
  const STROKE_ORDER_HEIGHT = 55;
  const ROW_GAP = 4;
  const CELL_GAP = 3;
  const SAFETY_MARGIN = 6;

  function getCharactersPerPage(settings) {
    const cell = (SHEET_CONTENT_WIDTH - (settings.columns - 1) * CELL_GAP) / settings.columns;
    const blockHeight =
      HEADING_HEIGHT +
      (settings.showStrokeOrder ? STROKE_ORDER_HEIGHT : 0) +
      settings.rowsPerCharacter * cell +
      (settings.rowsPerCharacter - 1) * ROW_GAP;
    const ratio = SHEET_RATIOS[settings.paperSize] || SHEET_RATIOS.a4;
    const available = SHEET_WIDTH * ratio - SHEET_FIXED_HEIGHT - CONTENT_PADDING_TOP - SAFETY_MARGIN;
    return Math.max(1, Math.floor((available + BLOCK_GAP) / (blockHeight + BLOCK_GAP)));
  }

  function buildPracticeRows(character, settings) {
    return Array.from({ length: settings.rowsPerCharacter }, (_, rowIndex) =>
      Array.from({ length: settings.columns }, (_, columnIndex) => {
        if (rowIndex !== 0) return { kind: "blank", character: "" };
        if (columnIndex === 0) return { kind: "model", character };
        if (columnIndex <= settings.traceCells) return { kind: "trace", character };
        return { kind: "blank", character: "" };
      })
    );
  }

  function buildWorksheetPlan(value, rawSettings = {}, contextualReadings = []) {
    const settings = normalizeSettings(rawSettings);
    const entries = buildCharacterEntries(value, {
      dedupe: settings.dedupe,
      limit: MAX_CHARACTERS,
      contextualReadings
    });
    const characters = entries.map((entry) => entry.character);
    const charactersPerPage = getCharactersPerPage(settings);
    const blocks = entries.map((entry) => ({
      character: entry.character,
      readings: entry.readings,
      rows: buildPracticeRows(entry.character, settings)
    }));
    const pages = [];
    for (let index = 0; index < blocks.length; index += charactersPerPage) {
      pages.push(blocks.slice(index, index + charactersPerPage));
    }
    return { characters, charactersPerPage, pages, settings };
  }

  function selectStrokeSteps(strokeCount, limit = 18) {
    const count = Math.max(0, Number(strokeCount) || 0);
    const maximum = Math.max(2, Number(limit) || 18);
    if (count <= maximum) return Array.from({ length: count }, (_, index) => index);
    return [...Array.from({ length: maximum - 1 }, (_, index) => index), count - 1];
  }

  return {
    GRID_STYLES,
    MAX_CHARACTERS,
    PAPER_SIZES,
    buildCharacterEntries,
    buildWorksheetPlan,
    extractHanCharacters,
    getContextualReadings,
    normalizeSettings,
    selectStrokeSteps
  };
});

(function () {
  "use strict";

  if (typeof document === "undefined") return;

  const core = globalThis.HanCharacterWorksheetCore;
  const body = document.body;
  if (body.dataset.toolPage !== "han-character-worksheet") return;
  const useJapaneseStandard = body.dataset.characterStandard === "japanese";

  const elements = {
    localeSelect: document.querySelector("#localeSelect"),
    form: document.querySelector("#worksheetControls"),
    input: document.querySelector("#worksheetInput"),
    title: document.querySelector("#worksheetTitle"),
    sample: document.querySelector("#worksheetSample"),
    clear: document.querySelector("#worksheetClear"),
    print: document.querySelector("#worksheetPrint"),
    paperSize: document.querySelector("#worksheetPaperSize"),
    gridStyle: document.querySelector("#worksheetGridStyle"),
    columns: document.querySelector("#worksheetColumns"),
    columnsValue: document.querySelector("#worksheetColumnsValue"),
    rows: document.querySelector("#worksheetRows"),
    rowsValue: document.querySelector("#worksheetRowsValue"),
    traceCells: document.querySelector("#worksheetTraceCells"),
    traceCellsValue: document.querySelector("#worksheetTraceCellsValue"),
    traceOpacity: document.querySelector("#worksheetTraceOpacity"),
    traceOpacityValue: document.querySelector("#worksheetTraceOpacityValue"),
    dedupe: document.querySelector("#worksheetDedupe"),
    showPinyin: document.querySelector("#worksheetShowPinyin"),
    showStrokeOrder: document.querySelector("#worksheetShowStrokeOrder"),
    count: document.querySelector("#worksheetCharacterCount"),
    status: document.querySelector("#worksheetStatus"),
    preview: document.querySelector("#worksheetPreview")
  };
  const localePrefixes = { "zh-CN": "", "zh-TW": "zh-tw/", en: "en/", ja: "ja/", ko: "ko/" };
  const strokeDataCache = new Map();
  let japaneseRecordMapPromise;
  let renderToken = 0;
  let renderTimer = 0;

  function message(key, values = {}) {
    const attribute = `message${key[0].toUpperCase()}${key.slice(1)}`;
    return (body.dataset[attribute] || key).replace(/\{(\w+)\}/g, (_, name) => values[name] ?? "");
  }

  function setStatus(key, type = "idle", values = {}) {
    elements.status.classList.toggle("is-ready", type === "ready");
    elements.status.classList.toggle("is-error", type === "error");
    elements.status.lastElementChild.textContent = message(key, values);
  }

  function getSettings() {
    return {
      paperSize: elements.paperSize.value,
      gridStyle: elements.gridStyle.value,
      columns: elements.columns.value,
      rowsPerCharacter: elements.rows.value,
      traceCells: elements.traceCells.value,
      traceOpacity: Number(elements.traceOpacity.value) / 100,
      dedupe: elements.dedupe.checked,
      showPinyin: elements.showPinyin.checked,
      showStrokeOrder: elements.showStrokeOrder.checked
    };
  }

  function updateControlReadouts() {
    const columns = Number(elements.columns.value);
    const traceMaximum = Math.max(0, columns - 1);
    elements.traceCells.max = String(traceMaximum);
    if (Number(elements.traceCells.value) > traceMaximum) {
      elements.traceCells.value = String(traceMaximum);
    }
    elements.columnsValue.textContent = elements.columns.value;
    elements.rowsValue.textContent = elements.rows.value;
    elements.traceCellsValue.textContent = elements.traceCells.value;
    elements.traceOpacityValue.textContent = `${elements.traceOpacity.value}%`;
  }

  // Traditional polyphones (還是, 銀行, 調皮) need the shared Traditional table for context readings.
  function contextualPinyin() {
    const pinyinPro = globalThis.pinyinPro;
    if (!pinyinPro?.pinyin) return undefined;
    const traditionalPinyin = globalThis.JianfanTraditionalPinyin;
    return traditionalPinyin
      ? (text, options) => traditionalPinyin.pinyin(pinyinPro, text, options)
      : pinyinPro.pinyin;
  }

  function scheduleRender(delay = 80) {
    window.clearTimeout(renderTimer);
    renderTimer = window.setTimeout(renderWorksheet, delay);
  }

  function getPinyin(character) {
    if (useJapaneseStandard) return "";
    try {
      const value = globalThis.pinyinPro?.pinyin(character, {
        toneType: "symbol",
        type: "array",
        traditional: true
      });
      return Array.isArray(value) ? value.join(" ") : String(value || "");
    } catch {
      return "";
    }
  }

  function createGridCell(cell, settings) {
    const element = document.createElement("span");
    element.className = `worksheet-grid-cell is-${settings.gridStyle} is-${cell.kind}`;
    element.setAttribute("aria-hidden", "true");
    if (cell.character) {
      const character = document.createElement("span");
      character.className = "worksheet-grid-character";
      character.textContent = cell.character;
      if (cell.kind === "trace") character.style.opacity = String(settings.traceOpacity);
      element.append(character);
    }
    return element;
  }

  function createPracticeRow(row, settings) {
    const element = document.createElement("div");
    element.className = "worksheet-practice-row";
    element.style.setProperty("--worksheet-columns", String(settings.columns));
    for (const cell of row) element.append(createGridCell(cell, settings));
    return element;
  }

  function createCharacterBlock(block, settings) {
    const section = document.createElement("section");
    section.className = "worksheet-character-block";
    section.dataset.character = block.character;

    const heading = document.createElement("div");
    heading.className = "worksheet-character-heading";
    const character = document.createElement("strong");
    character.textContent = block.character;
    const pronunciation = document.createElement("span");
    pronunciation.className = "worksheet-character-pinyin";
    pronunciation.textContent = settings.showPinyin
      ? block.readings.join(" / ") || getPinyin(block.character)
      : "";
    pronunciation.hidden = !settings.showPinyin;
    const strokeCount = document.createElement("small");
    strokeCount.className = "worksheet-stroke-count";
    heading.append(character, pronunciation, strokeCount);
    section.append(heading);

    if (settings.showStrokeOrder) {
      const strokeOrder = document.createElement("div");
      strokeOrder.className = "worksheet-stroke-order";
      strokeOrder.dataset.strokeCharacter = block.character;
      strokeOrder.setAttribute("aria-label", message("strokeOrderLabel", { character: block.character }));
      const loading = document.createElement("span");
      loading.className = "worksheet-stroke-loading";
      loading.textContent = message("strokeLoading");
      strokeOrder.append(loading);
      section.append(strokeOrder);
    }

    const rows = document.createElement("div");
    rows.className = "worksheet-practice-rows";
    for (const row of block.rows) rows.append(createPracticeRow(row, settings));
    section.append(rows);
    return section;
  }

  function createSheet(blocks, pageIndex, pageCount, settings) {
    const sheet = document.createElement("article");
    sheet.className = `worksheet-sheet is-${settings.paperSize}`;

    const header = document.createElement("header");
    header.className = "worksheet-sheet-header";
    const title = document.createElement("div");
    title.className = "worksheet-sheet-title";
    title.textContent = elements.title.value.trim() || body.dataset.defaultWorksheetTitle;
    const fields = document.createElement("div");
    fields.className = "worksheet-sheet-fields";
    fields.innerHTML = `<span>${body.dataset.nameLabel}</span><i></i><span>${body.dataset.dateLabel}</span><i></i>`;
    header.append(title, fields);
    sheet.append(header);

    const content = document.createElement("div");
    content.className = "worksheet-sheet-content";
    for (const block of blocks) content.append(createCharacterBlock(block, settings));
    sheet.append(content);

    const footer = document.createElement("footer");
    footer.className = "worksheet-sheet-footer";
    footer.innerHTML = `<span>JianFan.app</span><span>${pageIndex + 1} / ${pageCount}</span>`;
    sheet.append(footer);
    return sheet;
  }

  async function getStrokeData(character) {
    if (!strokeDataCache.has(character)) {
      const promise = useJapaneseStandard
        ? fetch(globalThis.JapaneseStrokeCore.dataUrlForKanji(character), {
            mode: "cors",
            cache: "force-cache"
          })
            .then((response) => {
              if (!response.ok) throw new Error(`KanjiVG data unavailable for ${character}`);
              return response.text();
            })
            .then((source) => ({
              standard: "japanese",
              ...globalThis.JapaneseStrokeCore.parseKanjiVgSource(source)
            }))
            .catch(() => null)
        : typeof globalThis.HanziWriter?.loadCharacterData === "function"
          ? globalThis.HanziWriter.loadCharacterData(character).catch(() => null)
          : Promise.resolve(null);
      strokeDataCache.set(character, promise);
    }
    return strokeDataCache.get(character);
  }

  function createStrokeDiagram(data, stepIndex) {
    const item = document.createElement("span");
    item.className = "worksheet-stroke-step";
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", data.standard === "japanese" ? "0 0 109 109" : "0 0 48 48");
    svg.setAttribute("aria-hidden", "true");
    const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
    if (data.standard !== "japanese") {
      const transform = globalThis.HanziWriter.getScalingTransform(48, 48, 3);
      group.setAttribute("transform", transform.transform);
    }
    for (let index = 0; index <= stepIndex; index += 1) {
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      const stroke = data.strokes[index];
      path.setAttribute("d", data.standard === "japanese" ? stroke.d : stroke);
      if (data.standard === "japanese") {
        path.setAttribute("fill", "none");
        path.setAttribute("stroke", index === stepIndex ? "#111827" : "#9ca3af");
        path.setAttribute("stroke-width", "3");
        path.setAttribute("stroke-linecap", "round");
        path.setAttribute("stroke-linejoin", "round");
      } else {
        path.setAttribute("fill", index === stepIndex ? "#111827" : "#9ca3af");
      }
      group.append(path);
    }
    svg.append(group);
    const label = document.createElement("small");
    label.textContent = String(stepIndex + 1);
    item.append(svg, label);
    return item;
  }

  async function renderStrokeOrders(characters, token) {
    const uniqueCharacters = Array.from(new Set(characters));
    let missing = 0;
    await Promise.all(
      uniqueCharacters.map(async (character) => {
        const data = await getStrokeData(character);
        if (token !== renderToken) return;
        const targets = Array.from(
          elements.preview.querySelectorAll("[data-stroke-character]")
        ).filter((target) => target.dataset.strokeCharacter === character);
        for (const target of targets) {
          target.replaceChildren();
          const countTarget = target.parentElement.querySelector(".worksheet-stroke-count");
          if (!data?.strokes?.length) {
            missing += 1;
            target.textContent = message("strokeMissing");
            target.classList.add("is-missing");
            continue;
          }
          countTarget.textContent = message("strokeCount", { count: data.strokes.length });
          const steps = core.selectStrokeSteps(data.strokes.length);
          steps.forEach((stepIndex, index) => {
            if (index === steps.length - 1 && stepIndex > index) {
              const ellipsis = document.createElement("span");
              ellipsis.className = "worksheet-stroke-ellipsis";
              ellipsis.textContent = "…";
              target.append(ellipsis);
            }
            target.append(createStrokeDiagram(data, stepIndex));
          });
        }
      })
    );
    return missing;
  }

  function getJapaneseRecordMap() {
    if (!japaneseRecordMapPromise) {
      japaneseRecordMapPromise = globalThis.JapaneseKanjiData.load({
        onProgress(progress) {
          if (progress.percent) setStatus("loadingDictionary", "idle", { percent: progress.percent });
        }
      }).then(globalThis.JapaneseKanjiData.buildRecordMap);
    }
    return japaneseRecordMapPromise;
  }

  async function renderJapaneseReadings(characters, token) {
    try {
      const records = await getJapaneseRecordMap();
      if (token !== renderToken) return characters.length;
      let missing = 0;
      for (const character of new Set(characters)) {
        const readings = globalThis.JapaneseKanjiData.worksheetReadings(records.get(character));
        if (!readings.length) missing += 1;
        const targets = Array.from(elements.preview.querySelectorAll(".worksheet-character-block"))
          .filter((target) => target.dataset.character === character);
        targets.forEach((target) => {
          target.querySelector(".worksheet-character-pinyin").textContent = readings.join(" / ");
        });
      }
      return missing;
    } catch (error) {
      console.error(error);
      return characters.length;
    }
  }

  function renderEmptyState() {
    const empty = document.createElement("div");
    empty.className = "worksheet-preview-empty";
    const glyph = document.createElement("span");
    glyph.setAttribute("aria-hidden", "true");
    glyph.textContent = "田";
    const text = document.createElement("p");
    text.textContent = message("empty");
    empty.append(glyph, text);
    elements.preview.replaceChildren(empty);
  }

  function renderWorksheet() {
    const token = ++renderToken;
    updateControlReadouts();
    const settings = getSettings();
    const contextualReadings = settings.showPinyin && !useJapaneseStandard
      ? core.getContextualReadings(
          elements.input.value,
          contextualPinyin(),
          globalThis.pinyinPro?.polyphonic
        )
      : [];
    const plan = core.buildWorksheetPlan(elements.input.value, settings, contextualReadings);
    elements.count.textContent = `${plan.characters.length} / ${core.MAX_CHARACTERS}`;

    if (!plan.characters.length) {
      renderEmptyState();
      setStatus("idle");
      return;
    }

    const fragment = document.createDocumentFragment();
    plan.pages.forEach((blocks, index) => {
      fragment.append(createSheet(blocks, index, plan.pages.length, plan.settings));
    });
    elements.preview.replaceChildren(fragment);
    const needsJapaneseReadings = useJapaneseStandard && plan.settings.showPinyin;
    const isLoadingResources = plan.settings.showStrokeOrder || needsJapaneseReadings;
    setStatus(isLoadingResources ? "loadingStrokes" : "ready", isLoadingResources ? "idle" : "ready", {
      count: plan.characters.length
    });
    const tasks = [];
    if (plan.settings.showStrokeOrder) tasks.push(renderStrokeOrders(plan.characters, token));
    if (needsJapaneseReadings) tasks.push(renderJapaneseReadings(plan.characters, token));
    if (tasks.length) {
      Promise.all(tasks).then((missingCounts) => {
        if (token !== renderToken) return;
        const hasMissing = missingCounts.some((count) => count > 0);
        setStatus(hasMissing ? "readyWithoutStrokes" : "ready", "ready", {
          count: plan.characters.length
        });
      });
    }
  }

  elements.form.addEventListener("input", () => scheduleRender());
  elements.form.addEventListener("change", () => scheduleRender(0));
  elements.sample.addEventListener("click", () => {
    elements.input.value = body.dataset.sampleText;
    scheduleRender(0);
  });
  elements.clear.addEventListener("click", () => {
    elements.input.value = "";
    scheduleRender(0);
    elements.input.focus();
  });
  elements.print.addEventListener("click", () => {
    const characters = core.extractHanCharacters(elements.input.value, {
      dedupe: elements.dedupe.checked
    });
    if (!characters.length) {
      setStatus("invalid", "error");
      elements.input.focus();
      return;
    }
    window.print();
  });
  // A saved list travels in the fragment, outside HTTP requests and referrers.
  const practice = new URLSearchParams(window.location.hash.slice(1)).get("practice");
  elements.localeSelect.addEventListener("change", () => {
    const locale = elements.localeSelect.value;
    localStorage.setItem("jianfan-locale", locale);
    localStorage.setItem("jianfan-locale-manual", "1");
    const characters = core.extractHanCharacters(elements.input.value, { dedupe: false }).join("");
    const searchParams = new URLSearchParams(window.location.search);
    if (characters && !practice) searchParams.set("character", characters);
    else searchParams.delete("character");
    const query = searchParams.size ? `?${searchParams.toString()}` : "";
    const fragment = practice && characters ? "#practice=" + encodeURIComponent(characters) : "";
    window.location.assign(`/${localePrefixes[locale]}han-character-worksheet/${query}${fragment}`);
  });

  const searchParams = new URLSearchParams(window.location.search);
  const requestedGrid = searchParams.get("grid");
  if (["tian", "mi", "square"].includes(requestedGrid)) elements.gridStyle.value = requestedGrid;
  const requestedTraceCells = Number.parseInt(searchParams.get("trace"), 10);
  if (Number.isInteger(requestedTraceCells)) {
    elements.traceCells.value = String(Math.min(Number(elements.traceCells.max), Math.max(0, requestedTraceCells)));
  }
  if (["0", "1"].includes(searchParams.get("pinyin"))) elements.showPinyin.checked = searchParams.get("pinyin") === "1";
  if (["0", "1"].includes(searchParams.get("strokes"))) elements.showStrokeOrder.checked = searchParams.get("strokes") === "1";
  updateControlReadouts();
  const requestedCharacters = practice || searchParams.get("character");
  elements.input.value = core.extractHanCharacters(requestedCharacters || "", { dedupe: false }).join("") || body.dataset.sampleText;
  renderWorksheet();
  if (!useJapaneseStandard) {
    globalThis.JianfanTraditionalPinyin?.load().then((map) => {
      if (map && elements.input.value) scheduleRender(0);
    });
  }
})();
