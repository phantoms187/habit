const forest = { r: 27 / 255, g: 67 / 255, b: 50 / 255 };
const forestDeep = { r: 8 / 255, g: 28 / 255, b: 21 / 255 };
const moss = { r: 45 / 255, g: 106 / 255, b: 79 / 255 };
const sage = { r: 82 / 255, g: 183 / 255, b: 136 / 255 };
const cream = { r: 244 / 255, g: 239 / 255, b: 230 / 255 };
const parchment = { r: 232 / 255, g: 220 / 255, b: 200 / 255 };
const sand = { r: 217 / 255, g: 199 / 255, b: 165 / 255 };
const ink = { r: 26 / 255, g: 36 / 255, b: 33 / 255 };
const muted = { r: 92 / 255, g: 107 / 255, b: 99 / 255 };
const paper = { r: 252 / 255, g: 250 / 255, b: 246 / 255 };
const bark = { r: 111 / 255, g: 78 / 255, b: 55 / 255 };
const placeholder = { r: 140 / 255, g: 132 / 255, b: 118 / 255 };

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

function stroke(node, color) {
  node.strokes = solid(color);
  node.strokeWeight = 1;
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

function input(parent, name, placeholderText, x, y, w, h) {
  const node = frame(parent, name, x, y, w, h);
  node.fills = solid(paper);
  node.cornerRadius = 14;
  stroke(node, sand);
  placeText(node, placeholderText, 14, (h - 24) / 2, 16, body, placeholder);
  return node;
}

function card(parent, name, x, y, height) {
  const node = frame(parent, name, x, y, 381, height || 449);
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
  placeText(node, title, 25, 25, 24.8, displayBold, forest, {
    letterSpacing: { unit: "PERCENT", value: -2 }
  });
  placeText(node, subtitle, 25, 68, 16, body, muted);
}

function halfHourLabels() {
  const labels = [];
  for (let minutes = 6 * 60; minutes <= 25 * 60; minutes += 30) {
    const hour24 = Math.floor(minutes / 60) % 24;
    const minute = minutes % 60;
    const suffix = hour24 < 12 ? "AM" : "PM";
    const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
    const mm = minute === 0 ? "00" : "30";
    labels.push(hour12 + ":" + mm + " " + suffix);
  }
  return labels;
}

function schedulingBlock(parent, x, y, width) {
  placeText(parent, "Block title", x, y, 13.6, bodyBold, bark);
  input(parent, "Block title field", "Walk, cook, rest", x, y + 22, width, 40);
  placeText(parent, "Starts", x, y + 72, 13.6, bodyBold, bark);
  placeText(parent, "Ends", x + width / 2 + 6, y + 72, 13.6, bodyBold, bark);
  const fieldWidth = (width - 12) / 2;
  input(parent, "Starts field", "--:--", x, y + 94, fieldWidth, 40);
  input(parent, "Ends field", "--:--", x + fieldWidth + 12, y + 94, fieldWidth, 40);
  button(parent, "Add block", x, y + 146, width, 36, true);
}

function slotShell(node, width, height) {
  node.layoutMode = "NONE";
  node.resize(width, height);
  node.fills = solid(cream);
  node.cornerRadius = 10;
  stroke(node, parchment);
  node.clipsContent = true;
}

function buildScheduleSlotSet() {
  const width = 331;
  const labels = halfHourLabels();

  const collapsed = figma.createComponent();
  collapsed.name = "State=Collapsed";
  slotShell(collapsed, 103, 32);
  placeText(collapsed, "6:00 AM", 8, 6, 11, bodyBold, moss);
  const expand = placeText(collapsed, "›", 0, 4, 16, bodyBold, forest);
  expand.x = 103 - expand.width - 8;

  const expanded = figma.createComponent();
  expanded.name = "State=Expanded";
  slotShell(expanded, width, 250);
  placeText(expanded, "6:00 AM", 12, 8, 14, bodyBold, moss);
  const collapse = placeText(expanded, "Collapse", 0, 8, 13, bodyBold, forest);
  collapse.x = width - collapse.width - 12;
  placeText(expanded, "Nothing scheduled at this time.", 12, 40, 13, bodyItalic, muted);
  schedulingBlock(expanded, 12, 68, width - 24);

  figma.currentPage.appendChild(collapsed);
  figma.currentPage.appendChild(expanded);
  collapsed.x = 1600;
  collapsed.y = 80;
  expanded.x = 1980;
  expanded.y = 80;

  const set = figma.combineAsVariants([collapsed, expanded], figma.currentPage);
  set.name = "Schedule slot";
  set.x = 1600;
  set.y = 80;
  return { collapsed, labels, slotWidth: 103, slotHeight: 32, gap: 8, columns: 3 };
}

function buildScreen() {
  const cardHeight = 449;
  const screen = figma.createFrame();
  screen.name = "Habit / Day / November 24";
  screen.layoutMode = "NONE";
  screen.resize(1440, 900);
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

  button(screen, "Previous", 130, 132, 88, 33, false);
  placeText(screen, "Tuesday, November 24, 2026", 226, 131, 23.2, display, forest, {
    letterSpacing: { unit: "PERCENT", value: -2 }
  });
  button(screen, "Next", 552, 132, 61, 33, false);
  button(screen, "Today", 1240, 132, 70, 33, true);

  const todos = card(screen, "Todos", 130, 186, cardHeight);
  cardHeading(todos, "Todo list", "Keep the list short enough to finish");
  placeText(todos, "No todos yet. Add one small thing.", 25, 110, 16, bodyItalic, muted);
  placeText(todos, "New todo", 25, 150, 13.6, bodyBold, bark);
  input(todos, "New todo field", "Write a letter, stretch, cook", 25, 176, 253, 46);
  button(todos, "Add", 288, 180, 68, 43, true);

  const schedule = card(screen, "Schedule", 529, 186, cardHeight);
  cardHeading(schedule, "Daily schedule", "Give the day a gentle shape");
  placeText(schedule, "Nothing scheduled yet.", 25, 110, 16, bodyItalic, muted);
  placeText(schedule, "Block title", 25, 150, 13.6, bodyBold, bark);
  input(schedule, "Block title field", "Walk, cook, rest", 25, 176, 331, 46);
  placeText(schedule, "Starts", 25, 233, 13.6, bodyBold, bark);
  placeText(schedule, "Ends", 196, 233, 13.6, bodyBold, bark);
  input(schedule, "Starts field", "--:--", 25, 259, 160, 48);
  input(schedule, "Ends field", "--:--", 196, 259, 160, 48);
  button(schedule, "Add block", 25, 318, 331, 43, true);

  const notes = card(screen, "Notes", 929, 186, cardHeight);
  cardHeading(notes, "Notes", "Leave a trail for tomorrow");
  placeText(notes, "No notes yet. Capture something small.", 25, 110, 16, bodyItalic, muted);
  placeText(notes, "Title", 25, 150, 13.6, bodyBold, bark);
  input(notes, "Title field", "Optional heading", 25, 176, 331, 46);
  placeText(notes, "Note", 25, 233, 13.6, bodyBold, bark);
  input(notes, "Note field", "What do you want to remember?", 25, 259, 331, 112);
  button(notes, "Save note", 25, 381, 331, 43, true);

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
    .filter((node) => node.name === "Schedule slot" || (node.type === "FRAME" && node.name.indexOf("Habit / Day") === 0))
    .forEach((node) => node.remove());

  const screen = buildScreen();
  figma.currentPage.appendChild(screen);
  figma.currentPage.selection = [screen];
  figma.viewport.scrollAndZoomIntoView([screen]);
  figma.closePlugin("Removed the half-hour slots. Daily schedule is empty again.");
}

main().catch((error) => {
  figma.closePlugin(error.message || String(error));
});
