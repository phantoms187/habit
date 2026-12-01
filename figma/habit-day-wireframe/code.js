/* Habit wireframe — matches main @ 658aea7 (sidebar, header timeframe, pickers, edit). */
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
const fern = { r: 216 / 255, g: 243 / 255, b: 220 / 255 };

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

let display;
let displayBold;
let body;
let bodyBold;
let bodyItalic;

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
  if (options && options.lineHeight) node.lineHeight = options.lineHeight;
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
  node.fills = [];
  // createFrame auto-appends to the current page; reparent when nested.
  if (parent) parent.appendChild(node);
  node.x = x;
  node.y = y;
  return node;
}

function stroke(node, color, weight) {
  node.strokes = solid(color);
  node.strokeWeight = weight == null ? 1 : weight;
  node.strokeAlign = "INSIDE";
}

function pill(parent, label, x, y, w, h, filled) {
  const node = frame(parent, label, x, y, w, h);
  node.cornerRadius = 999;
  node.fills = filled ? solid(moss) : solid(forestDeep);
  stroke(node, sage);
  const labelNode = placeText(node, label, 0, 0, 14, bodyBold, white);
  labelNode.x = (w - labelNode.width) / 2;
  labelNode.y = (h - labelNode.height) / 2;
  return node;
}

function button(parent, label, x, y, w, h, filled) {
  const node = frame(parent, label, x, y, w, h);
  node.cornerRadius = 999;
  node.fills = filled ? solid(forest) : solid(paper);
  if (!filled) stroke(node, sage);
  const labelNode = placeText(node, label, 0, 0, 14, bodyBold, filled ? paper : forest);
  labelNode.x = (w - labelNode.width) / 2;
  labelNode.y = (h - labelNode.height) / 2;
  return node;
}

function headerToday(parent, x, y) {
  const node = frame(parent, "Today", x, y, 72, 34);
  node.cornerRadius = 999;
  node.fills = solid(forestDeep);
  stroke(node, paper);
  const labelNode = placeText(node, "Today", 0, 0, 14, bodyBold, paper);
  labelNode.x = (72 - labelNode.width) / 2;
  labelNode.y = (34 - labelNode.height) / 2;
  return node;
}

function input(parent, name, placeholderText, x, y, w, h) {
  const node = frame(parent, name, x, y, w, h);
  node.fills = solid(paper);
  node.cornerRadius = 14;
  stroke(node, sand);
  placeText(node, placeholderText, 14, (h - 22) / 2, 15, body, placeholder);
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
  placeText(row, time, 12, 12, 13, bodyBold, ink);
  placeText(row, title, 118, 11, 14, bodyBold, ink);
  categoryTag(row, category, w - 78, 11);
  return row;
}

function arrowBtn(parent, name, x, y, dir) {
  const node = frame(parent, name, x, y, 34, 34);
  node.cornerRadius = 999;
  node.fills = solid(forestDeep);
  stroke(node, paper);
  const glyph = placeText(node, dir === "prev" ? "<" : ">", 0, 0, 18, bodyBold, paper);
  glyph.x = (34 - glyph.width) / 2;
  glyph.y = (34 - glyph.height) / 2 - 1;
  return node;
}

function shellBackground(screen) {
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
}

function buildSidebar(parent, active, editing) {
  const sidebar = frame(parent, "Sidebar", 0, 107, 168, parent.height - 107);
  sidebar.fills = [
    {
      type: "GRADIENT_LINEAR",
      gradientTransform: [
        [0, 1, 0],
        [-1, 0, 1]
      ],
      gradientStops: [
        { position: 0, color: withAlpha(forestDeep, 1) },
        { position: 1, color: withAlpha(forest, 1) }
      ]
    }
  ];

  const dash = frame(sidebar, "Dashboard tab", 12, 16, 144, 36);
  dash.cornerRadius = 999;
  dash.fills = solid(active === "dashboard" ? moss : forestDeep);
  stroke(dash, sage);
  placeText(dash, "Dashboard", 14, 8, 14, bodyBold, white);

  const pencil = frame(dash, "Pencil", 108, 4, 28, 28);
  pencil.cornerRadius = 999;
  pencil.fills = editing ? solid(white) : solid(moss);
  const pencilGlyph = placeText(pencil, "edit", 0, 0, 9, bodyBold, editing ? moss : white);
  pencilGlyph.x = (28 - pencilGlyph.width) / 2;
  pencilGlyph.y = (28 - pencilGlyph.height) / 2;
  placeText(sidebar, "pencil: circular hover only", 12, 58, 10, bodyItalic, fern);

  const sched = frame(sidebar, "Schedule tab", 12, 88, 144, 36);
  sched.cornerRadius = 999;
  sched.fills = solid(active === "schedule" ? moss : forestDeep);
  stroke(sched, sage);
  placeText(sched, "Schedule", 14, 8, 14, bodyBold, white);
  placeText(sidebar, "moss hover on nav", 12, 132, 10, bodyItalic, fern);

  return sidebar;
}

function buildHeader(parent, opts) {
  const header = frame(parent, "Header", 0, 0, parent.width, 107);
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
  placeText(header, "Habit", 80, 24, 27, displayBold, paper, {
    letterSpacing: { unit: "PERCENT", value: -2 }
  });
  placeText(header, "Let's get going!", 80, 60, 15, body, sage);

  const navX = 400;
  const navY = 8;
  if (opts.mode === "weekly") {
    arrowBtn(header, "Prev", navX, navY + 6, "prev");
    const week = placeText(header, "Week 49", navX + 50, navY, 28, displayBold, paper, {
      lineHeight: { unit: "PIXELS", value: 34 }
    });
    week.x = navX + 50 + (300 - week.width) / 2;
    const range = placeText(
      header,
      "Sun, Nov 30 - Sat, Dec 6, 2026",
      navX + 50,
      navY + 34,
      16,
      displayBold,
      paper,
      { lineHeight: { unit: "PIXELS", value: 20 } }
    );
    range.x = navX + 50 + (300 - Math.min(range.width, 300)) / 2;
    arrowBtn(header, "Next", navX + 370, navY + 6, "next");
  } else if (opts.mode === "monthly") {
    arrowBtn(header, "Prev", navX + 40, navY + 18, "prev");
    const label = placeText(header, "December 2026", navX + 90, navY + 18, 28, displayBold, paper, {
      lineHeight: { unit: "PIXELS", value: 34 }
    });
    label.x = navX + 90 + (220 - label.width) / 2;
    arrowBtn(header, "Next", navX + 330, navY + 18, "next");
  } else {
    arrowBtn(header, "Prev", navX, navY + 18, "prev");
    const label = placeText(
      header,
      opts.dateLabel || "Tuesday, December 1, 2026",
      navX + 50,
      navY + 18,
      26,
      displayBold,
      paper,
      { lineHeight: { unit: "PIXELS", value: 32 } }
    );
    label.x = navX + 50 + Math.max(0, (280 - label.width) / 2);
    arrowBtn(header, "Next", navX + 350, navY + 18, "next");
  }

  const views = ["Daily", "Weekly", "Monthly", "Agenda"];
  const activeView = opts.activeView || "Daily";
  let vx = navX + 30;
  views.forEach((view) => {
    const w = view === "Monthly" ? 92 : view === "Weekly" ? 84 : view === "Agenda" ? 84 : 72;
    pill(header, view, vx, 68, w, 28, view === activeView);
    vx += w + 8;
  });

  headerToday(header, parent.width - 100, 36);
  return header;
}

function entryCard(parent, name, x, y, w, h, title, subtitle, emptyText, showAdd, sample) {
  const node = card(parent, name, x, y, w, h);
  cardHeading(node, title, subtitle);
  if (sample) {
    placeText(node, sample, 22, subtitle ? 88 : 68, 15, bodyBold, forest);
  } else if (emptyText) {
    placeText(node, emptyText, 22, subtitle ? 88 : 68, 14, bodyItalic, muted);
  }
  if (showAdd) {
    placeText(node, "Add field", 22, h - 92, 13, bodyBold, bark);
    input(node, "field", "What's happening", 22, h - 68, w - 100, 40);
    button(node, "+", w - 66, h - 66, 40, 36, true);
  }
  return node;
}

function buildDashboardDisplay(screen) {
  shellBackground(screen);
  buildHeader(screen, { mode: "daily", activeView: "Daily" });
  buildSidebar(screen, "dashboard", false);

  const left = 188;
  const right = 820;
  const wideW = 600;

  entryCard(
    screen,
    "Excitement",
    left,
    128,
    wideW,
    200,
    "I'm Excited about:",
    null,
    null,
    false,
    "Morning coffee walk"
  );
  entryCard(screen, "Exercise", right, 128, wideW, 200, "Exercise", "ripped yet?", null, false, "Push-ups");
  entryCard(
    screen,
    "Priorities",
    left,
    348,
    wideW,
    220,
    "Priorities",
    "What are we getting done today?",
    null,
    false,
    "Ship Figma sync"
  );

  const todos = card(screen, "Todos", right, 348, wideW, 220);
  cardHeading(todos, "Todo list", "Keep the list short enough to finish");
  placeText(todos, "[ ] Reply to Sheila", 22, 88, 15, body, forest);

  const notes = card(screen, "Notes", left, 588, 1232, 160);
  cardHeading(notes, "Notes", "Leave a trail for tomorrow");
  placeText(notes, "Capture: main tip 658aea7 matches wireframe.", 22, 88, 14, body, forest);
  placeText(
    screen,
    "Display mode - saved content only; add controls hidden until pencil edit.",
    left,
    770,
    13,
    bodyItalic,
    muted
  );
}

function buildDashboardEdit(screen) {
  shellBackground(screen);
  buildHeader(screen, { mode: "daily", activeView: "Daily" });
  buildSidebar(screen, "dashboard", true);

  const left = 188;
  const right = 820;
  const wideW = 600;

  entryCard(screen, "Excitement", left, 128, wideW, 200, "I'm Excited about:", null, "", true, null);
  entryCard(screen, "Exercise", right, 128, wideW, 200, "Exercise", "ripped yet?", "", true, null);
  entryCard(
    screen,
    "Priorities",
    left,
    348,
    wideW,
    220,
    "Priorities",
    "What are we getting done today?",
    "",
    true,
    null
  );

  const todos = card(screen, "Todos", right, 348, wideW, 220);
  cardHeading(todos, "Todo list", "Keep the list short enough to finish");
  placeText(todos, "New todo", 22, 100, 13, bodyBold, bark);
  input(todos, "New todo field", "Write a letter, stretch, cook", 22, 124, 460, 40);
  button(todos, "Add", 500, 126, 68, 36, true);

  const notes = card(screen, "Notes", left, 588, 1232, 160);
  cardHeading(notes, "Notes", "Leave a trail for tomorrow");
  placeText(notes, "Title", 22, 88, 13, bodyBold, bark);
  input(notes, "Title field", "Optional heading", 22, 110, 280, 36);
  placeText(notes, "Note", 330, 88, 13, bodyBold, bark);
  input(notes, "Note field", "What do you want to remember?", 330, 110, 420, 36);
  placeText(
    screen,
    "Edit mode - blank slate; add buttons only while pencil is pressed.",
    left,
    770,
    13,
    bodyItalic,
    muted
  );
}

function buildScheduleDaily(screen) {
  shellBackground(screen);
  buildHeader(screen, { mode: "daily", activeView: "Daily" });
  buildSidebar(screen, "schedule", false);

  const board = card(screen, "Daily schedule", 188, 128, 1232, 620);
  cardHeading(board, "Today's Schedule", "Let's Go!");
  placeText(board, "7:00 AM - Wake Up", 22, 88, 14, bodyBold, bark);

  const gapTop = frame(board, "Half-hour end-cap (wake to first)", 22, 116, 1188, 36);
  gapTop.fills = solid(parchment);
  gapTop.cornerRadius = 8;
  placeText(gapTop, "half-hour end-cap gap (daily only)", 16, 8, 13, bodyItalic, muted);

  scheduleEntry(board, "Deep work", "9:00-10:30", "work", 22, 164, 1188);
  scheduleEntry(board, "Walk the dogs", "11:00-11:30", "dogs", 22, 220, 1188);
  scheduleEntry(board, "Practice", "2:00-3:00", "music", 22, 276, 1188);

  const gapBot = frame(board, "Half-hour end-cap (last to bed)", 22, 332, 1188, 36);
  gapBot.fills = solid(parchment);
  gapBot.cornerRadius = 8;
  placeText(gapBot, "half-hour end-cap gap (daily only)", 16, 8, 13, bodyItalic, muted);

  placeText(board, "12:00 AM - Bed Time", 22, 384, 14, bodyBold, bark);
  placeText(
    board,
    "No gap expand/minimize toggle on main (reverted).",
    22,
    420,
    13,
    bodyItalic,
    muted
  );

  placeText(board, "Event title", 22, 460, 13, bodyBold, bark);
  input(board, "Event title field", "Walk, cook, rest", 22, 482, 420, 40);
  button(board, "Add event", 456, 484, 110, 36, true);
}

function buildScheduleWeekly(screen) {
  shellBackground(screen);
  buildHeader(screen, { mode: "weekly", activeView: "Weekly" });
  buildSidebar(screen, "schedule", false);

  const board = card(screen, "Weekly / Agenda gaps", 188, 128, 1232, 420);
  cardHeading(board, "Week agenda", "15px below wake / above bed - not half-hour caps");
  placeText(board, "7:00am - Wake Up", 22, 96, 15, bodyBold, bark);
  const spacer1 = frame(board, "15px below wake", 22, 124, 200, 15);
  spacer1.fills = solid(sage);
  placeText(board, "Deep work - Mon 9:00", 22, 150, 14, body, forest);
  placeText(board, "Practice - Wed 14:00", 22, 178, 14, body, forest);
  const spacer2 = frame(board, "15px above bed", 22, 210, 200, 15);
  spacer2.fills = solid(sage);
  placeText(board, "12:00am - Bed Time", 22, 236, 15, bodyBold, bark);
  placeText(
    board,
    "Weekly header: Week N at 28px over date range at 16px, centered between arrows.",
    22,
    290,
    13,
    bodyItalic,
    muted
  );
  placeText(
    board,
    "Full words always: Daily / Weekly / Monthly / Agenda (no two-letter fan-out).",
    22,
    320,
    13,
    bodyItalic,
    muted
  );
}

function monthGrid(parent, x, y, highlightWeek) {
  const pop = card(parent, "Month grid", x, y, 320, 340);
  const toolbar = frame(pop, "Toolbar", 12, 12, 296, 36);
  toolbar.fills = [];
  placeText(toolbar, "< Nov >", 8, 8, 14, bodyBold, forest);
  placeText(toolbar, "< 2026 >", 190, 8, 14, bodyBold, forest);

  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  days.forEach((d, i) => placeText(pop, d, 18 + i * 42, 60, 11, bodyBold, muted));

  let day = 1;
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 7; col += 1) {
      if (day > 30) break;
      const cx = 14 + col * 42;
      const cy = 88 + row * 42;
      const cell = frame(pop, "Day " + day, cx, cy, 36, 36);
      cell.cornerRadius = 8;
      const inWeek = highlightWeek && day >= 24 && day <= 30;
      const hovered = highlightWeek && day >= 17 && day <= 23;
      cell.fills = inWeek ? solid(moss) : hovered ? solid(parchment) : solid(paper);
      if (inWeek || hovered) stroke(cell, sage);
      const t = placeText(cell, String(day), 0, 0, 13, bodyBold, inWeek ? white : forest);
      t.x = (36 - t.width) / 2;
      t.y = (36 - t.height) / 2;
      day += 1;
    }
  }
  return pop;
}

function buildPickers(screen) {
  shellBackground(screen);
  placeText(screen, "Calendar pickers (main)", 40, 36, 28, displayBold, forest, {
    letterSpacing: { unit: "PERCENT", value: -2 }
  });
  placeText(
    screen,
    "Daily = full month grid (month left / year right). Monthly = month+year. Weekly/Agenda = month grid + whole-week highlight + hover week.",
    40,
    78,
    14,
    body,
    muted
  );

  placeText(screen, "Daily picker", 40, 120, 18, displayBold, forest);
  monthGrid(screen, 40, 150, false);

  placeText(screen, "Weekly / Agenda picker", 400, 120, 18, displayBold, forest);
  monthGrid(screen, 400, 150, true);
  placeText(screen, "selected week = moss / hover week = parchment", 400, 510, 12, bodyItalic, muted);

  const monthPop = card(screen, "Month+year picker", 760, 150, 280, 280);
  placeText(monthPop, "< 2026 >", 96, 16, 16, bodyBold, forest);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  months.forEach((m, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const cell = frame(monthPop, m, 20 + col * 84, 60 + row * 48, 72, 36);
    cell.cornerRadius = 10;
    cell.fills = m === "Dec" ? solid(moss) : solid(paper);
    if (m === "Dec") stroke(cell, sage);
    const t = placeText(cell, m, 0, 0, 14, bodyBold, m === "Dec" ? white : forest);
    t.x = (72 - t.width) / 2;
    t.y = (36 - t.height) / 2;
  });
  placeText(screen, "Monthly picker", 760, 120, 18, displayBold, forest);
}

function makeScreen(name, w, h, builder) {
  const screen = frame(null, name, 0, 0, w, h);
  screen.clipsContent = true;
  builder(screen);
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

  figma.currentPage.name = "Main chrome - Dec 2026 sync";
  figma.currentPage.children
    .filter(
      (node) =>
        node.name === "Schedule slot" ||
        (node.type === "FRAME" &&
          (node.name.indexOf("Habit /") === 0 || node.name.indexOf("Calendar pickers") === 0))
    )
    .forEach((node) => node.remove());

  const specs = [
    ["Habit / Dashboard / Daily display", 1440, 820, buildDashboardDisplay],
    ["Habit / Dashboard / Daily edit", 1440, 820, buildDashboardEdit],
    ["Habit / Schedule / Daily gaps", 1440, 820, buildScheduleDaily],
    ["Habit / Schedule / Weekly header", 1440, 620, buildScheduleWeekly],
    ["Calendar pickers (main)", 1100, 560, buildPickers]
  ];

  const screens = [];
  let x = 80;
  const errors = [];
  specs.forEach((spec) => {
    try {
      const screen = makeScreen(spec[0], spec[1], spec[2], spec[3]);
      // Root frames stay on the page from createFrame; just position them.
      screen.x = x;
      screen.y = 80;
      x += screen.width + 80;
      screens.push(screen);
    } catch (error) {
      const message = String(error && error.message ? error.message : error);
      errors.push(spec[0] + ": " + message);
      const failed = frame(figma.currentPage, spec[0] + " ERROR", x, 80, 900, 200);
      failed.fills = solid(paper);
      placeText(failed, message, 24, 80, 16, bodyBold, bark);
      x += failed.width + 80;
      screens.push(failed);
    }
  });

  figma.currentPage.selection = screens;
  figma.viewport.scrollAndZoomIntoView(screens);
  figma.closePlugin(
    errors.length
      ? "Wireframe partial: " + errors.join(" | ")
      : "Habit wireframe refreshed to match main (sidebar, timeframe words, pickers, edit, gaps)."
  );
}

main().catch((error) => {
  figma.closePlugin(error.message || String(error));
});
