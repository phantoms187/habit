/* Post-revert Habit capture — locked dogs/music, set7 entries, no shade picker. */
const forest = { r: 27 / 255, g: 67 / 255, b: 50 / 255 };
const forestDeep = { r: 8 / 255, g: 28 / 255, b: 21 / 255 };
const moss = { r: 45 / 255, g: 106 / 255, b: 79 / 255 };
const sage = { r: 82 / 255, g: 183 / 255, b: 136 / 255 };
const cream = { r: 244 / 255, g: 239 / 255, b: 230 / 255 };
const parchment = { r: 232 / 255, g: 220 / 255, b: 200 / 255 };
const sand = { r: 217 / 255, g: 199 / 255, b: 165 / 255 };
const muted = { r: 92 / 255, g: 107 / 255, b: 99 / 255 };
const paper = { r: 252 / 255, g: 250 / 255, b: 246 / 255 };
const bark = { r: 111 / 255, g: 78 / 255, b: 55 / 255 };
const placeholder = { r: 140 / 255, g: 132 / 255, b: 118 / 255 };
const white = { r: 1, g: 1, b: 1 };

/* Locked fills: dogs 30% darker auburn + white ink; music lightest pumpkin. */
const CATEGORY_FILLS = {
  work: { r: 238 / 255, g: 196 / 255, b: 214 / 255 },
  dogs: { r: 110 / 255, g: 59 / 255, b: 38 / 255 },
  music: { r: 240 / 255, g: 192 / 255, b: 128 / 255 },
  health: { r: 240 / 255, g: 228 / 255, b: 168 / 255 },
  growth: { r: 184 / 255, g: 220 / 255, b: 176 / 255 }
};

const CATEGORY_DEEP = {
  work: { r: 217 / 255, g: 146 / 255, b: 176 / 255 },
  dogs: { r: 85 / 255, g: 40 / 255, b: 25 / 255 },
  music: { r: 235 / 255, g: 168 / 255, b: 95 / 255 },
  health: { r: 212 / 255, g: 200 / 255, b: 106 / 255 },
  growth: { r: 143 / 255, g: 196 / 255, b: 138 / 255 }
};

function solid(color) {
  return [{ type: "SOLID", color }];
}

function withAlpha(color, a) {
  return { r: color.r, g: color.g, b: color.b, a };
}

function inkFor(label) {
  return label === "dogs" ? white : forest;
}

function borderFor(label) {
  return label === "dogs" ? white : forest;
}

let display;
let displayBold;
let body;
let bodyBold;
let bodyItalic;

async function loadFirst(candidates) {
  for (const font of candidates) {
    try {
      await figma.loadFontAsync(font);
      return font;
    } catch (error) {
      // try next
    }
  }
  throw new Error("Could not load a matching font");
}

function textNode(characters, size, font, color, options) {
  const node = figma.createText();
  node.fontName = font;
  node.characters = characters;
  node.fontSize = size;
  node.lineHeight = { unit: "PERCENT", value: 150 };
  node.fills = solid(color);
  if (options && options.letterSpacing) node.letterSpacing = options.letterSpacing;
  node.textAutoResize = "WIDTH_AND_HEIGHT";
  return node;
}

function placeText(parent, characters, x, y, size, font, color, options) {
  const node = textNode(characters, size, font, color, options);
  parent.appendChild(node);
  node.x = x;
  node.y = y;
  return node;
}

function frame(parent, name, x, y, w, h) {
  const node = figma.createFrame();
  node.name = name;
  node.layoutMode = "NONE";
  node.resize(w, h);
  node.clipsContent = false;
  parent.appendChild(node);
  node.x = x;
  node.y = y;
  return node;
}

function stroke(node, color, weight) {
  node.strokes = solid(color);
  node.strokeWeight = weight == null ? 1 : weight;
  node.strokeAlign = "INSIDE";
}

function button(parent, label, x, y, w, h, filled) {
  const node = frame(parent, label, x, y, w, h);
  node.cornerRadius = 999;
  node.fills = filled ? solid(forest) : [];
  if (!filled) stroke(node, sage);
  const labelNode = placeText(node, label, 0, 0, 15.2, bodyBold, filled ? paper : forest);
  labelNode.x = (w - labelNode.width) / 2;
  labelNode.y = (h - labelNode.height) / 2;
  return node;
}

function headerButton(parent, label, x, y, w, h) {
  const node = frame(parent, label, x, y, w, h);
  node.cornerRadius = 999;
  node.fills = [];
  stroke(node, paper);
  const labelNode = placeText(node, label, 0, 0, 14, bodyBold, paper);
  labelNode.x = (w - labelNode.width) / 2;
  labelNode.y = (h - labelNode.height) / 2;
  return node;
}

function input(parent, name, placeholderText, x, y, w, h) {
  const node = frame(parent, name, x, y, w, h);
  node.fills = solid(paper);
  node.cornerRadius = 14;
  stroke(node, sand);
  placeText(node, placeholderText, 14, (h - 24) / 2, 16, body, placeholder);
  return node;
}

function card(parent, name, x, y, width, height) {
  const node = frame(parent, name, x, y, width, height || 280);
  node.fills = solid(paper);
  node.cornerRadius = 22;
  stroke(node, parchment);
  node.effects = [
    {
      type: "DROP_SHADOW",
      color: withAlpha(forest, 0.12),
      offset: { x: 0, y: 10 },
      radius: 30,
      spread: 0,
      visible: true,
      blendMode: "NORMAL"
    }
  ];
  return node;
}

function cardHeading(node, title, subtitle) {
  placeText(node, title, 22, 20, 22, displayBold, forest, {
    letterSpacing: { unit: "PERCENT", value: -2 }
  });
  if (subtitle) placeText(node, subtitle, 22, 52, 14, body, muted);
}

function entryListCard(parent, name, x, y, w, h, title, subtitle, empty, fieldLabel, placeholderText) {
  const node = card(parent, name, x, y, w, h);
  cardHeading(node, title, subtitle);
  const emptyY = subtitle ? 88 : 68;
  placeText(node, empty, 22, emptyY, 14, bodyItalic, muted);
  placeText(node, fieldLabel, 22, h - 92, 13, bodyBold, bark);
  input(node, fieldLabel + " field", placeholderText, 22, h - 68, w - 100, 40);
  button(node, "+", w - 66, h - 66, 40, 36, true);
  return node;
}

function categoryChip(parent, label, x, y, active) {
  const fill = CATEGORY_FILLS[label];
  const chip = frame(parent, "Category/" + label + (active ? "/selected" : ""), x, y, 78, 28);
  chip.cornerRadius = 8;
  chip.fills = solid(fill);
  stroke(chip, borderFor(label), active ? 3 : 1);
  const t = placeText(chip, label, 0, 0, 12, bodyBold, inkFor(label));
  t.x = (78 - t.width) / 2;
  t.y = (28 - t.height) / 2;
  return chip;
}

function categoryTag(parent, label, x, y) {
  const fill = CATEGORY_FILLS[label] || parchment;
  const tag = frame(parent, "Tag/" + label, x, y, 58, 22);
  tag.cornerRadius = 6;
  tag.fills = solid(fill);
  stroke(tag, borderFor(label));
  const t = placeText(tag, label, 0, 0, 11, bodyBold, inkFor(label));
  t.x = (58 - t.width) / 2;
  t.y = (22 - t.height) / 2;
  return tag;
}

function timeInline(parent, label, value, x, y) {
  placeText(parent, label, x, y, 12, bodyBold, bark);
  const field = frame(parent, label + " picker", x, y + 18, 120, 36);
  field.fills = solid(paper);
  field.cornerRadius = 10;
  stroke(field, sand);
  placeText(field, value, 12, 8, 14, bodyBold, forest);
  return field;
}

/* Set7-ish entry: soft dual-end deep + lighter mid (approx with solid deep + opacity). */
function scheduleEntry(parent, title, time, category, x, y, w) {
  const deep = CATEGORY_DEEP[category] || sand;
  const row = frame(parent, "Entry/" + category, x, y, w, 44);
  row.cornerRadius = 8;
  row.fills = [
    {
      type: "GRADIENT_LINEAR",
      gradientTransform: [
        [1, 0, 0],
        [0, 1, 0]
      ],
      gradientStops: [
        { position: 0, color: withAlpha(deep, 1) },
        { position: 0.5, color: withAlpha(paper, 0.55) },
        { position: 1, color: withAlpha(deep, 1) }
      ]
    }
  ];
  const ink = inkFor(category);
  placeText(row, "■", 10, 12, 10, bodyBold, ink);
  placeText(row, time, 28, 12, 13, bodyBold, ink);
  placeText(row, title, 150, 11, 14, bodyBold, ink);
  categoryTag(row, category, w - 150, 11);
  placeText(row, "✎", w - 70, 10, 14, body, ink);
  placeText(row, "×", w - 44, 8, 16, bodyBold, ink);
  return row;
}

function buildScreen() {
  const screen = figma.createFrame();
  screen.name = "Habit / Day / post-revert locked chrome";
  screen.layoutMode = "NONE";
  screen.resize(1440, 1280);
  screen.clipsContent = true;
  screen.fills = [
    {
      type: "GRADIENT_RADIAL",
      gradientTransform: [
        [0.9, 0, 0.05],
        [0, 1.15, -0.2]
      ],
      gradientStops: [
        { position: 0, color: withAlpha(parchment, 1) },
        { position: 0.42, color: withAlpha(cream, 1) },
        { position: 1, color: withAlpha(sand, 1) }
      ]
    }
  ];
  screen.x = 80;
  screen.y = 80;

  const header = frame(screen, "Header", 0, 0, 1440, 107);
  header.fills = [
    {
      type: "GRADIENT_LINEAR",
      gradientTransform: [
        [0.7, 0.7, -0.2],
        [-0.7, 0.7, 0.5]
      ],
      gradientStops: [
        { position: 0, color: withAlpha(forestDeep, 1) },
        { position: 1, color: withAlpha(forest, 1) }
      ]
    }
  ];

  const mark = frame(header, "Mark", 28, 34, 38, 38);
  mark.fills = solid(moss);
  mark.cornerRadius = 12;
  const markText = placeText(mark, "H", 0, 0, 16, displayBold, paper, {
    letterSpacing: { unit: "PERCENT", value: -2 }
  });
  markText.x = (38 - markText.width) / 2;
  markText.y = (38 - markText.height) / 2;
  placeText(header, "Habit", 80, 20, 27.2, displayBold, paper, {
    letterSpacing: { unit: "PERCENT", value: -2 }
  });
  placeText(header, "Let's get going!", 80, 63, 16, body, sage);
  headerButton(header, "Today", 1320, 36, 80, 36);

  button(screen, "Previous", 48, 128, 88, 33, false);
  placeText(screen, "Wednesday, November 25, 2026", 150, 127, 22, display, forest, {
    letterSpacing: { unit: "PERCENT", value: -2 }
  });
  button(screen, "Next", 560, 128, 61, 33, false);

  const left = 48;
  const right = 732;
  const wideW = 660;

  entryListCard(
    screen,
    "Excitement",
    left,
    180,
    wideW,
    220,
    "I'm Excited about:",
    null,
    "No excitement yet.",
    "Excitement today",
    "What's happening"
  );

  entryListCard(
    screen,
    "Exercise",
    right,
    180,
    wideW,
    220,
    "Exercise",
    "ripped yet?",
    "No exercise chosen yet.",
    "Exercise for the day",
    "What's happening"
  );

  entryListCard(
    screen,
    "Priorities",
    left,
    420,
    wideW,
    240,
    "Priorities",
    "What are we getting done today?",
    "No priorities yet.",
    "New priority",
    "What's happening"
  );

  const schedule = card(screen, "Schedule", right, 420, wideW, 620);
  cardHeading(schedule, "Today's Schedule", "Let's Go!");
  placeText(
    schedule,
    "Locked: music=lightest #F0C080 · dogs=#6E3B26 white text · set7 sunburst · no shade picker",
    22,
    78,
    11,
    bodyItalic,
    muted
  );
  timeInline(schedule, "Wake time", "7:00 AM", 22, 100);

  const entryW = wideW - 44;
  scheduleEntry(schedule, "Deep work", "9:00–10:30", "work", 22, 168, entryW);
  scheduleEntry(schedule, "Walk the dogs", "11:00–11:30", "dogs", 22, 220, entryW);
  scheduleEntry(schedule, "Practice", "2:00–3:00", "music", 22, 272, entryW);

  timeInline(schedule, "Bed time", "12:00 AM", 22, 330);

  placeText(schedule, "Event title", 22, 400, 13, bodyBold, bark);
  input(schedule, "Event title field", "Walk, cook, rest", 22, 420, 420, 40);
  button(schedule, "Add event", 456, 422, 110, 36, true);

  placeText(schedule, "Event start", 22, 472, 13, bodyBold, bark);
  placeText(schedule, "Event end", 200, 472, 13, bodyBold, bark);
  input(schedule, "Start field", "--:--", 22, 492, 160, 36);
  input(schedule, "End field", "--:--", 200, 492, 160, 36);

  placeText(schedule, "Category (single chips — picker gone)", 22, 540, 13, bodyBold, bark);
  const presets = ["work", "dogs", "music", "health", "growth"];
  presets.forEach((name, i) => {
    categoryChip(schedule, name, 22 + i * 86, 562, name === "dogs");
  });
  const plus = frame(schedule, "Custom category +", 22 + presets.length * 86, 562, 28, 28);
  plus.fills = [];
  stroke(plus, bark);
  plus.cornerRadius = 8;
  const plusText = placeText(plus, "+", 0, 0, 16, bodyBold, bark);
  plusText.x = (28 - plusText.width) / 2;
  plusText.y = (28 - plusText.height) / 2;

  const todos = card(screen, "Todos", left, 680, wideW, 260);
  cardHeading(todos, "Todo list", "Keep the list short enough to finish");
  placeText(todos, "No todos yet. Add one small thing.", 22, 88, 14, bodyItalic, muted);
  placeText(todos, "New todo", 22, 150, 13, bodyBold, bark);
  input(todos, "New todo field", "Write a letter, stretch, cook", 22, 172, 480, 40);
  button(todos, "Add", 520, 174, 68, 36, true);

  const notes = card(screen, "Notes", left, 960, 1344, 180);
  cardHeading(notes, "Notes", "Leave a trail for tomorrow");
  placeText(notes, "No notes yet. Capture something small.", 22, 88, 14, bodyItalic, muted);
  placeText(notes, "Title", 700, 88, 13, bodyBold, bark);
  input(notes, "Title field", "Optional heading", 700, 110, 280, 36);
  placeText(notes, "Note", 1000, 88, 13, bodyBold, bark);
  input(notes, "Note field", "What do you want to remember?", 1000, 110, 300, 36);

  return screen;
}

async function main() {
  display = await loadFirst([
    { family: "Fraunces", style: "Regular" },
    { family: "Times New Roman", style: "Regular" }
  ]);
  displayBold = await loadFirst([
    { family: "Fraunces", style: "SemiBold" },
    { family: "Fraunces", style: "Semi Bold" },
    { family: "Fraunces", style: "Bold" },
    { family: "Times New Roman", style: "Bold" }
  ]);
  body = await loadFirst([
    { family: "Nunito", style: "Regular" },
    { family: "Segoe UI", style: "Regular" }
  ]);
  bodyBold = await loadFirst([
    { family: "Nunito", style: "Bold" },
    { family: "Segoe UI", style: "Bold" }
  ]);
  bodyItalic = await loadFirst([
    { family: "Nunito", style: "Italic" },
    { family: "Segoe UI", style: "Italic" }
  ]);

  figma.currentPage.name = "Day view — locked chrome";
  figma.currentPage.children
    .filter(
      (node) =>
        node.name === "Schedule slot" ||
        (node.type === "FRAME" && node.name.indexOf("Habit / Day") === 0)
    )
    .forEach((node) => node.remove());

  const screen = buildScreen();
  figma.currentPage.appendChild(screen);
  figma.currentPage.selection = [screen];
  figma.viewport.scrollAndZoomIntoView([screen]);
  figma.closePlugin(
    "Habit Tracker capture: locked dogs/music, set7 entries, shade picker gone."
  );
}

main().catch((error) => {
  figma.closePlugin(error.message || String(error));
});
