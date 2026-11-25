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
const lightGold = { r: 232 / 255, g: 185 / 255, b: 35 / 255 };

const CATEGORY_PASTELS = {
  work: { r: 247 / 255, g: 214 / 255, b: 232 / 255 },
  dogs: { r: 253 / 255, g: 224 / 255, b: 200 / 255 },
  music: { r: 253 / 255, g: 224 / 255, b: 200 / 255 },
  health: { r: 248 / 255, g: 240 / 255, b: 196 / 255 },
  growth: { r: 216 / 255, g: 240 / 255, b: 212 / 255 }
};

const CATEGORY_NEONS = {
  work: { r: 1, g: 79 / 255, b: 216 / 255 },
  dogs: { r: 1, g: 138 / 255, b: 26 / 255 },
  music: { r: 1, g: 138 / 255, b: 26 / 255 },
  health: { r: 1, g: 230 / 255, b: 0 },
  growth: { r: 57 / 255, g: 1, b: 20 / 255 }
};

function solid(color) {
  return [{ type: "SOLID", color }];
}

function withAlpha(color, a) {
  return { r: color.r, g: color.g, b: color.b, a };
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
      // try the next installed face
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
  const fill = active ? CATEGORY_NEONS[label] : CATEGORY_PASTELS[label];
  const chip = frame(parent, "Category/" + label + (active ? "/selected" : ""), x, y, 72, 28);
  chip.cornerRadius = 8;
  chip.fills = solid(fill);
  stroke(chip, bark);
  const t = placeText(chip, label, 0, 0, 12, bodyBold, bark);
  t.x = (72 - t.width) / 2;
  t.y = (28 - t.height) / 2;

  if (active) {
    // Static stand-in for 30 forest orbit stars + gold CCW chaser (motion is CSS-only in app)
    for (let i = 0; i < 8; i += 1) {
      const angle = (Math.PI * 2 * i) / 8;
      const sx = 36 + Math.cos(angle) * 34 - 4;
      const sy = 14 + Math.sin(angle) * 18 - 4;
      const star = placeText(chip, "★", sx, sy, 8, bodyBold, i % 2 === 0 ? lightGold : forest);
      star.name = "Orbit star";
    }
  }
  return chip;
}

function categoryTag(parent, label, x, y) {
  const fill = CATEGORY_PASTELS[label] || parchment;
  const tag = frame(parent, "Tag/" + label, x, y, 58, 22);
  tag.cornerRadius = 6;
  tag.fills = solid(fill);
  stroke(tag, bark);
  const t = placeText(tag, label, 0, 0, 11, bodyBold, bark);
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

function buildScreen() {
  const screen = figma.createFrame();
  screen.name = "Habit / Day / November 25";
  screen.layoutMode = "NONE";
  screen.resize(1440, 1180);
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

  // Board mirrors Dashboard.styles grid (desktop)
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

  const schedule = card(screen, "Schedule", right, 420, wideW, 520);
  cardHeading(schedule, "Daily schedule", "Give the day a gentle shape");
  timeInline(schedule, "Wake time", "7:11 AM", 22, 88);

  const sample = frame(schedule, "Entry sample", 22, 160, wideW - 44, 40);
  sample.fills = [];
  placeText(sample, "9:00–10:30 AM", 0, 10, 13, bodyBold, moss);
  placeText(sample, "Deep work", 130, 8, 15, bodyBold, forest);
  categoryTag(sample, "work", 240, 8);
  placeText(sample, "✎", wideW - 100, 8, 16, body, bark);
  placeText(sample, "×", wideW - 72, 6, 18, bodyBold, bark);

  timeInline(schedule, "Bed time", "12:11 AM", 22, 214);

  placeText(schedule, "Event title", 22, 280, 13, bodyBold, bark);
  input(schedule, "Event title field", "Walk, cook, rest", 22, 300, 420, 40);
  button(schedule, "Add event", 456, 302, 110, 36, true);

  placeText(schedule, "Event start", 22, 352, 13, bodyBold, bark);
  placeText(schedule, "Event end", 200, 352, 13, bodyBold, bark);
  input(schedule, "Start field", "--:--", 22, 372, 160, 36);
  input(schedule, "End field", "--:--", 200, 372, 160, 36);

  placeText(schedule, "Category", 22, 420, 13, bodyBold, bark);
  const presets = ["work", "dogs", "music", "health", "growth"];
  presets.forEach((name, i) => {
    categoryChip(schedule, name, 22 + i * 80, 442, name === "work");
  });
  const plus = frame(schedule, "Custom category +", 22 + presets.length * 80, 442, 28, 28);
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
    "Updated Habit day wireframe to match local app (focus lists, wake/bed, category chips)."
  );
}

main().catch((error) => {
  figma.closePlugin(error.message || String(error));
});
