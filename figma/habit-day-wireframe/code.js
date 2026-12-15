/* Full-fidelity Habit wireframe — date-nav squares hug label (PR #103 a99a5c1). */
const forest = { r: 0x1b / 255, g: 0x43 / 255, b: 0x32 / 255 };
const forestDeep = { r: 0x08 / 255, g: 0x1c / 255, b: 0x15 / 255 };
const moss = { r: 0x2d / 255, g: 0x6a / 255, b: 0x4f / 255 };
const sage = { r: 0x52 / 255, g: 0xb7 / 255, b: 0x88 / 255 };
const fern = { r: 0x95 / 255, g: 0xd5 / 255, b: 0xb2 / 255 };
const cream = { r: 0xf4 / 255, g: 0xef / 255, b: 0xe6 / 255 };
const parchment = { r: 0xe8 / 255, g: 0xdc / 255, b: 0xc8 / 255 };
const sand = { r: 0xd9 / 255, g: 0xc7 / 255, b: 0xa5 / 255 };
const bark = { r: 0x6f / 255, g: 0x4e / 255, b: 0x37 / 255 };
const muted = { r: 0x5c / 255, g: 0x6b / 255, b: 0x63 / 255 };
const ink = { r: 0x1a / 255, g: 0x24 / 255, b: 0x21 / 255 };
const paper = { r: 0xfc / 255, g: 0xfa / 255, b: 0xf6 / 255 };
const white = { r: 1, g: 1, b: 1 };
const placeholder = { r: 140 / 255, g: 132 / 255, b: 118 / 255 };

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

function rgb(color) {
  return { r: color.r, g: color.g, b: color.b };
}
function rgba(color, a) {
  return { r: color.r, g: color.g, b: color.b, a: a };
}
function solid(color) {
  // SOLID paints require RGB only (no alpha on color).
  return [{ type: "SOLID", color: rgb(color) }];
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
      // next
    }
  }
  throw new Error("Could not load a matching font");
}

function textNode(characters, size, font, color, options) {
  const node = figma.createText();
  node.fontName = font;
  node.characters = characters;
  node.fontSize = size;
  node.lineHeight = (options && options.lineHeight) || { unit: "PERCENT", value: 120 };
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

function softShadow(node) {
  node.effects = [
    {
      type: "DROP_SHADOW",
      color: rgba(forest, 0.12),
      offset: { x: 0, y: 10 },
      radius: 30,
      spread: 0,
      visible: true,
      blendMode: "NORMAL"
    }
  ];
}

function pageBg(screen) {
  screen.fills = [
    {
      type: "GRADIENT_RADIAL",
      gradientTransform: [
        [0.85, 0, 0.08],
        [0, 1.1, -0.15]
      ],
      gradientStops: [
        { position: 0, color: rgba(parchment, 1) },
        { position: 0.42, color: rgba(cream, 1) },
        { position: 1, color: rgba(sand, 1) }
      ]
    }
  ];
}

function headerGradient(node) {
  node.fills = [
    {
      type: "GRADIENT_LINEAR",
      gradientTransform: [
        [0.7, 0.7, -0.15],
        [-0.7, 0.7, 0.45]
      ],
      gradientStops: [
        { position: 0, color: rgba(forestDeep, 1) },
        { position: 1, color: rgba(forest, 1) }
      ]
    }
  ];
}

function sidebarGradient(node) {
  node.fills = [
    {
      type: "GRADIENT_LINEAR",
      gradientTransform: [
        [0, 1, 0],
        [-1, 0, 1]
      ],
      gradientStops: [
        { position: 0, color: rgba(forestDeep, 1) },
        { position: 1, color: rgba(forest, 1) }
      ]
    }
  ];
}

function pillBtn(parent, label, x, y, w, h, active) {
  const node = frame(parent, label, x, y, w, h);
  node.cornerRadius = 999;
  node.fills = active ? solid(moss) : [];
  stroke(node, sage);
  const t = placeText(node, label, 0, 0, 15.2, bodyBold, white);
  t.x = (w - t.width) / 2;
  t.y = (h - t.height) / 2;
  return node;
}

/** Square prev/next — matches web HeaderNavButton 2.1rem / Android 44.dp, radii.sm. */
const DATE_NAV_SIDE = 34;
const DATE_NAV_GAP = 4;
const DATE_NAV_RADIUS = 8;

function dateNavButton(parent, name, x, y, dir) {
  const node = frame(parent, name, x, y, DATE_NAV_SIDE, DATE_NAV_SIDE);
  node.cornerRadius = DATE_NAV_RADIUS;
  node.fills = [];
  stroke(node, sage);
  const g = placeText(node, dir === "prev" ? "<" : ">", 0, 0, 16, bodyBold, white);
  g.x = (DATE_NAV_SIDE - g.width) / 2;
  g.y = (DATE_NAV_SIDE - g.height) / 2 - 1;
  return node;
}

/**
 * Centered prev + date + next cluster (no 17.5|65|17.5 columns).
 * Buttons sit flush against the date label with DATE_NAV_GAP.
 */
function placeDateNavCluster(header, centerX, midY, labelNodes) {
  const nodes = Array.isArray(labelNodes) ? labelNodes : [labelNodes];
  let minX = Infinity;
  let maxX = -Infinity;
  nodes.forEach((n) => {
    if (n.x < minX) minX = n.x;
    if (n.x + n.width > maxX) maxX = n.x + n.width;
  });
  const btnY = midY - DATE_NAV_SIDE / 2;
  dateNavButton(header, "Prev", minX - DATE_NAV_GAP - DATE_NAV_SIDE, btnY, "prev");
  dateNavButton(header, "Next", maxX + DATE_NAV_GAP, btnY, "next");
}

function card(parent, name, x, y, w, h) {
  const node = frame(parent, name, x, y, w, h);
  node.fills = solid(paper);
  node.cornerRadius = 22;
  stroke(node, parchment);
  softShadow(node);
  return node;
}

function cardTitle(parent, title, subtitle, x, y) {
  const t = placeText(parent, title, x, y, 28, displayBold, forest, {
    letterSpacing: { unit: "PERCENT", value: -2 },
    lineHeight: { unit: "PIXELS", value: 34 }
  });
  if (subtitle) {
    placeText(parent, subtitle, x, y + t.height + 6, 14, body, muted, {
      lineHeight: { unit: "PIXELS", value: 21 }
    });
  }
  return t;
}

function categoryTag(parent, label, x, y) {
  const tag = frame(parent, "Tag/" + label, x, y, 58, 22);
  tag.cornerRadius = 6;
  tag.fills = solid(CATEGORY_FILLS[label] || parchment);
  stroke(tag, borderFor(label));
  const t = placeText(tag, label, 0, 0, 11, bodyBold, inkFor(label));
  t.x = (58 - t.width) / 2;
  t.y = (22 - t.height) / 2;
  return tag;
}

function scheduleBubble(parent, title, time, category, x, y, w) {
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
        { position: 0, color: rgba(deep, 1) },
        { position: 0.5, color: rgba(paper, 0.55) },
        { position: 1, color: rgba(deep, 1) }
      ]
    }
  ];
  const color = inkFor(category);
  placeText(row, time, 12, 12, 13, bodyBold, color);
  placeText(row, title, 120, 11, 14, bodyBold, color);
  categoryTag(row, category, w - 78, 11);
  return row;
}

/** App shell: Header (brand | timeframe | Today) + Sidebar + Pane */
function buildShell(screen, opts) {
  pageBg(screen);
  const W = screen.width;
  const H = screen.height;
  const headerH = 118;
  const sideW = 168; // ~10.5rem

  const header = frame(screen, "Header", 0, 0, W, headerH);
  headerGradient(header);

  // Brand
  const mark = frame(header, "Mark", 28, 38, 38, 38);
  mark.fills = solid(moss);
  mark.cornerRadius = 12;
  const markT = placeText(mark, "H", 0, 0, 16, displayBold, white, {
    letterSpacing: { unit: "PERCENT", value: -2 }
  });
  markT.x = (38 - markT.width) / 2;
  markT.y = (38 - markT.height) / 2;
  placeText(header, "Habit", 78, 32, 27.2, displayBold, white, {
    letterSpacing: { unit: "PERCENT", value: -2 },
    lineHeight: { unit: "PIXELS", value: 33 }
  });
  placeText(header, "Let's get going!", 78, 68, 15, body, sage, {
    lineHeight: { unit: "PIXELS", value: 22 }
  });

  // Center timeframe: prev + date + next hug (no side columns)
  const centerX = W / 2;
  const activeView = opts.activeView || "Daily";
  if (opts.mode === "weekly") {
    const week = placeText(header, "Week 50", 0, 14, 28, displayBold, white, {
      lineHeight: { unit: "PIXELS", value: 34 }
    });
    week.x = centerX - week.width / 2;
    const range = placeText(header, "Sun, Dec 14 – Sat, Dec 20, 2026", 0, 50, 16, displayBold, white, {
      lineHeight: { unit: "PIXELS", value: 20 }
    });
    range.x = centerX - range.width / 2;
    placeDateNavCluster(header, centerX, 42, [week, range]);
  } else if (opts.mode === "monthly") {
    const label = placeText(header, "Dec 2026", 0, 28, 28, displayBold, white, {
      lineHeight: { unit: "PIXELS", value: 34 }
    });
    label.x = centerX - label.width / 2;
    placeDateNavCluster(header, centerX, 28 + label.height / 2, label);
  } else {
    const label = placeText(header, opts.dateLabel || "Mon, Dec 14, 2026", 0, 28, 28, displayBold, white, {
      lineHeight: { unit: "PIXELS", value: 34 }
    });
    label.x = centerX - label.width / 2;
    placeDateNavCluster(header, centerX, 28 + label.height / 2, label);
  }

  // Web chrome: Daily / Weekly / Monthly only (Agenda removed)
  const views = [
    { label: "Daily", w: 72 },
    { label: "Weekly", w: 84 },
    { label: "Monthly", w: 92 }
  ];
  const viewsW = views.reduce((sum, v) => sum + v.w, 0) + 8 * (views.length - 1);
  let vx = centerX - viewsW / 2;
  views.forEach((v) => {
    pillBtn(header, v.label, vx, 78, v.w, 28, v.label === activeView);
    vx += v.w + 8;
  });

  // Today (header variant)
  const today = frame(header, "Today", W - 168, 42, 72, 34);
  today.cornerRadius = 999;
  today.fills = [];
  stroke(today, sage);
  const tt = placeText(today, "Today", 0, 0, 14, bodyBold, white);
  tt.x = (72 - tt.width) / 2;
  tt.y = (34 - tt.height) / 2;

  // Avatar stand-in
  const avatar = frame(header, "User", W - 80, 40, 38, 38);
  avatar.cornerRadius = 999;
  avatar.fills = solid(moss);
  const at = placeText(avatar, "D", 0, 0, 14, bodyBold, white);
  at.x = (38 - at.width) / 2;
  at.y = (38 - at.height) / 2;

  // Sidebar
  const sidebar = frame(screen, "Sidebar", 0, headerH, sideW, H - headerH);
  sidebarGradient(sidebar);

  const dash = frame(sidebar, "Dashboard tab", 12, 16, sideW - 24, 36);
  dash.cornerRadius = 999;
  dash.fills = opts.activeNav === "dashboard" ? solid(moss) : [];
  stroke(dash, sage);
  placeText(dash, "Dashboard", 14, 8, 15.2, bodyBold, white);
  const pencil = frame(dash, "Pencil", sideW - 24 - 34, 4, 28, 28);
  pencil.cornerRadius = 999;
  pencil.fills = opts.editing ? solid(paper) : [];
  // Pencil glyph: prefer unicode; fall back to ASCII if the loaded font rejects it.
  let pg;
  try {
    pg = placeText(pencil, "\u270E", 0, 0, 14, bodyBold, opts.editing ? moss : white);
  } catch (error) {
    pg = placeText(pencil, "P", 0, 0, 13, bodyBold, opts.editing ? moss : white);
  }
  pg.x = (28 - pg.width) / 2;
  pg.y = (28 - pg.height) / 2;

  const sched = frame(sidebar, "Schedule tab", 12, 60, sideW - 24, 36);
  sched.cornerRadius = 999;
  sched.fills = opts.activeNav === "schedule" ? solid(moss) : [];
  stroke(sched, sage);
  placeText(sched, "Schedule", 14, 8, 15.2, bodyBold, white);

  return { headerH, sideW, paneX: sideW + 28, paneY: headerH + 24, paneW: W - sideW - 56 };
}

function dashCard(parent, name, x, y, w, h, title, subtitle, editing, addLabel, sample) {
  const node = card(parent, name, x, y, w, h);
  // Narrow top-right cluster cards: slightly smaller title so labels fit.
  const titleSize = w < 280 ? 22 : 28;
  const titleLH = w < 280 ? 26 : 34;
  const t = placeText(node, title, 18, 18, titleSize, displayBold, forest, {
    letterSpacing: { unit: "PERCENT", value: -2 },
    lineHeight: { unit: "PIXELS", value: titleLH }
  });
  if (subtitle) {
    placeText(node, subtitle, 18, 18 + t.height + 4, 13, body, muted, {
      lineHeight: { unit: "PIXELS", value: 18 }
    });
  }
  if (editing) {
    const plus = frame(node, "Add plus", Math.max(24, w - 34), 14, 19, 19);
    plus.fills = [];
    const p = placeText(plus, "+", 0, 0, 16, bodyBold, forest);
    p.x = (19 - p.width) / 2;
    p.y = (19 - p.height) / 2 - 2;
    if (w >= 240 && addLabel) {
      const label = placeText(node, addLabel, 0, 16, 12, bodyBold, forest);
      label.x = Math.max(18, plus.x - label.width - 6);
    }
  } else if (sample) {
    placeText(node, sample, 18, subtitle ? 70 : 58, 14, body, ink, {
      lineHeight: { unit: "PIXELS", value: 20 }
    });
  }
  return node;
}

/** Cream row matching Days until / Times this month entry chips. */
function entryRow(parent, name, x, y, w, h) {
  const row = frame(parent, name, x, y, w, h);
  row.cornerRadius = 10;
  row.fills = solid(cream);
  stroke(row, parchment);
  return row;
}

/** Times this month ↓ N ↑ counter pill. */
function countPill(parent, count, x, y) {
  const pill = frame(parent, "Count pill", x, y, 72, 28);
  pill.cornerRadius = 8;
  pill.fills = solid(cream);
  stroke(pill, parchment);
  const down = placeText(pill, "\u2193", 4, 4, 13, bodyBold, forest);
  down.x = 6;
  down.y = (28 - down.height) / 2;
  const n = placeText(pill, String(count), 0, 0, 14, bodyBold, forest);
  n.x = (72 - n.width) / 2;
  n.y = (28 - n.height) / 2;
  const up = placeText(pill, "\u2191", 0, 0, 13, bodyBold, forest);
  up.x = 72 - up.width - 6;
  up.y = (28 - up.height) / 2;
  return pill;
}

function daysUntilLines(parent, lines, x, y, w) {
  let cy = y;
  lines.forEach((line, i) => {
    const row = entryRow(parent, "Days until/" + i, x, cy, w, 40);
    placeText(row, line, 12, 10, 14, body, forest, {
      lineHeight: { unit: "PIXELS", value: 20 }
    });
    cy += 48;
  });
}

function timesMonthRows(parent, rows, x, y, w) {
  let cy = y;
  rows.forEach((rowData, i) => {
    const row = entryRow(parent, "Times/" + rowData.title, x, cy, w, 44);
    placeText(row, rowData.title, 12, 12, 14, body, forest, {
      lineHeight: { unit: "PIXELS", value: 20 }
    });
    countPill(row, rowData.count, Math.max(12, w - 84), 8);
    cy += 52;
  });
}

function buildDashboard(screen, editing) {
  const { paneX, paneY, paneW } = buildShell(screen, {
    activeNav: "dashboard",
    activeView: "Daily",
    mode: "daily",
    editing
  });
  const gap = 24;
  const colW = (paneW - gap) / 2;
  // Top-right cluster: Exercise | Days until | Times this month (equal slots @ ≥900px).
  const clusterGap = 16;
  const clusterX = paneX + colW + gap;
  const slotW = (colW - clusterGap * 2) / 3;
  const row1H = 220;
  const prioritiesH = 168;
  const recordingsH = 120;
  const tasksH = prioritiesH + gap + recordingsH;
  const notesH = 140;

  dashCard(
    screen,
    "Excitement",
    paneX,
    paneY,
    colW,
    row1H,
    "I'm Excited about:",
    null,
    editing,
    "Add Excitement",
    null
  );

  dashCard(
    screen,
    "Exercise",
    clusterX,
    paneY,
    slotW,
    row1H,
    "Exercise",
    "ripped yet?",
    editing,
    "Add Exercise",
    null
  );

  const daysCard = dashCard(
    screen,
    "Days until",
    clusterX + slotW + clusterGap,
    paneY,
    slotW,
    row1H,
    "Days until",
    null,
    editing,
    "Add countdown",
    null
  );
  if (!editing) {
    daysUntilLines(
      daysCard,
      ["Vacation — 14 days until", "Taxes — 42 days until"],
      16,
      72,
      Math.max(40, slotW - 32)
    );
  }

  const timesCard = dashCard(
    screen,
    "Times this month",
    clusterX + (slotW + clusterGap) * 2,
    paneY,
    slotW,
    row1H,
    "Times this month",
    null,
    editing,
    "Add tracker",
    null
  );
  if (!editing) {
    timesMonthRows(
      timesCard,
      [
        { title: "Gym", count: 3 },
        { title: "Floss", count: 12 }
      ],
      16,
      72,
      Math.max(40, slotW - 32)
    );
  }

  const row2Y = paneY + row1H + gap;
  dashCard(
    screen,
    "Priorities",
    paneX,
    row2Y,
    colW,
    prioritiesH,
    "Priorities",
    "What are we getting done today?",
    editing,
    "Add Priority",
    null
  );
  dashCard(
    screen,
    "Recordings",
    paneX,
    row2Y + prioritiesH + gap,
    colW,
    recordingsH,
    "Recordings",
    null,
    editing,
    "Add Recording",
    editing ? null : null
  );
  dashCard(
    screen,
    "Tasks",
    paneX + colW + gap,
    row2Y,
    colW,
    tasksH,
    "Tasks",
    "Keep the list short enough to finish",
    editing,
    "Add Task",
    null
  );
  dashCard(
    screen,
    "Notes",
    paneX,
    row2Y + tasksH + gap,
    paneW,
    notesH,
    "Notes",
    "Leave a trail for tomorrow",
    editing,
    "Add Note",
    null
  );
}

function buildScheduleDaily(screen) {
  const { paneX, paneY, paneW } = buildShell(screen, {
    activeNav: "schedule",
    activeView: "Daily",
    mode: "daily",
    editing: false
  });
  const board = card(screen, "Today's Schedule", paneX, paneY, paneW, 620);
  cardTitle(board, "Today's Schedule", "Let's Go!", 24, 22);

  placeText(board, "7:00 AM  Wake Up", 24, 88, 14, bodyBold, bark);
  const gapTop = frame(board, "Half-hour end-cap wake", 24, 114, paneW - 48, 40);
  gapTop.fills = solid(parchment);
  gapTop.cornerRadius = 8;
  placeText(gapTop, "half-hour end-cap (daily)", 14, 10, 13, bodyItalic, muted);

  const entryW = paneW - 48;
  scheduleBubble(board, "Deep work", "9:00-10:30", "work", 24, 168, entryW);
  scheduleBubble(board, "Walk the dogs", "11:00-11:30", "dogs", 24, 224, entryW);
  scheduleBubble(board, "Practice", "2:00-3:00", "music", 24, 280, entryW);

  const gapBot = frame(board, "Half-hour end-cap bed", 24, 336, paneW - 48, 40);
  gapBot.fills = solid(parchment);
  gapBot.cornerRadius = 8;
  placeText(gapBot, "half-hour end-cap (daily)", 14, 10, 13, bodyItalic, muted);

  placeText(board, "12:00 AM  Bed Time", 24, 390, 14, bodyBold, bark);

  placeText(board, "Add event", Math.max(24, paneW - 130), 24, 13, bodyBold, forest);
  const plus = frame(board, "Add plus", Math.max(40, paneW - 48), 22, 19, 19);
  plus.fills = [];
  const p = placeText(plus, "+", 0, 0, 18, bodyBold, forest);
  p.x = (19 - p.width) / 2;
  p.y = (19 - p.height) / 2 - 2;
}

function buildScheduleWeekly(screen) {
  const { paneX, paneY, paneW } = buildShell(screen, {
    activeNav: "schedule",
    activeView: "Weekly",
    mode: "weekly",
    editing: false
  });
  const board = card(screen, "Week agenda", paneX, paneY, paneW, 420);
  cardTitle(board, "Week agenda", null, 24, 22);
  placeText(board, "7:00am - Wake Up", 24, 78, 14, bodyBold, bark);
  const sp1 = frame(board, "15px below wake", 24, 104, 180, 15);
  sp1.fills = solid(sage);
  placeText(board, "Deep work  Mon 9:00", 24, 132, 14, body, ink);
  placeText(board, "Practice  Wed 14:00", 24, 160, 14, body, ink);
  const sp2 = frame(board, "15px above bed", 24, 190, 180, 15);
  sp2.fills = solid(sage);
  placeText(board, "12:00am - Bed Time", 24, 216, 14, bodyBold, bark);
}

function monthGrid(parent, x, y, highlightWeek) {
  const pop = frame(parent, highlightWeek ? "Week picker" : "Day picker", x, y, 296, 310);
  pop.fills = solid(cream);
  pop.cornerRadius = 14;
  stroke(pop, bark);
  softShadow(pop);

  // month left / year right toolbar
  placeText(pop, "<", 12, 14, 14, bodyBold, forest);
  placeText(pop, "December", 36, 14, 16, displayBold, forest);
  placeText(pop, ">", 128, 14, 14, bodyBold, forest);
  placeText(pop, "<", 180, 14, 14, bodyBold, forest);
  placeText(pop, "2026", 204, 14, 16, displayBold, forest);
  placeText(pop, ">", 260, 14, 14, bodyBold, forest);

  const days = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  days.forEach((d, i) => {
    const t = placeText(pop, d, 10 + i * 40, 48, 10, bodyBold, muted);
    t.x = 10 + i * 40 + (36 - t.width) / 2;
  });

  let day = 1;
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 7; col += 1) {
      if (day > 31) break;
      const cx = 10 + col * 40;
      const cy = 72 + row * 42;
      const cell = frame(pop, "D" + day, cx, cy, 36, 36);
      cell.cornerRadius = 8;
      const inWeek = highlightWeek && day >= 29 && day <= 31;
      const hovered = highlightWeek && day >= 22 && day <= 28;
      const selected = !highlightWeek && day === 1;
      if (selected || inWeek) {
        cell.fills = solid(forest);
        stroke(cell, forest);
      } else if (hovered) {
        cell.fills = solid(parchment);
        stroke(cell, sage);
      } else {
        cell.fills = [];
      }
      const t = placeText(cell, String(day), 0, 0, 14, bodyBold, selected || inWeek ? paper : ink);
      t.x = (36 - t.width) / 2;
      t.y = (36 - t.height) / 2;
      day += 1;
    }
  }
  return pop;
}

function buildPickers(screen) {
  pageBg(screen);
  placeText(screen, "Calendar pickers", 40, 36, 28, displayBold, forest, {
    letterSpacing: { unit: "PERCENT", value: -2 }
  });
  placeText(
    screen,
    "Daily: month grid (month left / year right). Monthly: month+year. Weekly: whole-week highlight + hover week.",
    40,
    78,
    14,
    body,
    muted
  );

  placeText(screen, "Daily", 40, 120, 16, displayBold, forest);
  monthGrid(screen, 40, 148, false);

  placeText(screen, "Weekly", 370, 120, 16, displayBold, forest);
  monthGrid(screen, 370, 148, true);

  placeText(screen, "Monthly", 700, 120, 16, displayBold, forest);
  const monthPop = frame(screen, "Month+year picker", 700, 148, 280, 280);
  monthPop.fills = solid(cream);
  monthPop.cornerRadius = 14;
  stroke(monthPop, bark);
  softShadow(monthPop);
  placeText(monthPop, "<  2026  >", 88, 16, 16, displayBold, forest);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  months.forEach((m, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const cell = frame(monthPop, m, 16 + col * 86, 56 + row * 48, 78, 40);
    cell.cornerRadius = 8;
    const selected = m === "Dec";
    cell.fills = solid(selected ? forest : paper);
    stroke(cell, selected ? forest : sand);
    const t = placeText(cell, m, 0, 0, 14, bodyBold, selected ? paper : bark);
    t.x = (78 - t.width) / 2;
    t.y = (40 - t.height) / 2;
  });
}

/** Android phone chrome — same square date-nav cluster as web (44.dp ≈ 44px). */
function buildAndroidDaily(screen) {
  pageBg(screen);
  const W = screen.width;
  const headerH = 168;
  const header = frame(screen, "Android header", 0, 0, W, headerH);
  headerGradient(header);

  const mark = frame(header, "Mark", 18, 16, 38, 38);
  mark.fills = solid(moss);
  mark.cornerRadius = 12;
  const markT = placeText(mark, "H", 0, 0, 16, displayBold, white, {
    letterSpacing: { unit: "PERCENT", value: -2 }
  });
  markT.x = (38 - markT.width) / 2;
  markT.y = (38 - markT.height) / 2;
  placeText(header, "Habit", 68, 14, 24, displayBold, white, {
    letterSpacing: { unit: "PERCENT", value: -2 },
    lineHeight: { unit: "PIXELS", value: 28 }
  });
  placeText(header, "Let's get going!", 68, 42, 13, body, sage);

  const today = frame(header, "Today", W - 86, 20, 68, 30);
  today.cornerRadius = 999;
  today.fills = [];
  stroke(today, sage);
  const tt = placeText(today, "Today", 0, 0, 13, bodyBold, white);
  tt.x = (68 - tt.width) / 2;
  tt.y = (30 - tt.height) / 2;

  // Android DateNavSide = 44.dp squares, DateNavGap = 4.dp
  const androidSide = 44;
  const androidGap = 4;
  const label = placeText(header, "Mon, Dec 14, 2026", 0, 78, 22, displayBold, white, {
    lineHeight: { unit: "PIXELS", value: 28 }
  });
  label.x = (W - label.width) / 2;
  const btnY = 78 + label.height / 2 - androidSide / 2;
  const prev = frame(header, "Prev", label.x - androidGap - androidSide, btnY, androidSide, androidSide);
  prev.cornerRadius = DATE_NAV_RADIUS;
  prev.fills = [];
  stroke(prev, sage);
  const pg = placeText(prev, "<", 0, 0, 20, bodyBold, white);
  pg.x = (androidSide - pg.width) / 2;
  pg.y = (androidSide - pg.height) / 2 - 1;
  const next = frame(header, "Next", label.x + label.width + androidGap, btnY, androidSide, androidSide);
  next.cornerRadius = DATE_NAV_RADIUS;
  next.fills = [];
  stroke(next, sage);
  const ng = placeText(next, ">", 0, 0, 20, bodyBold, white);
  ng.x = (androidSide - ng.width) / 2;
  ng.y = (androidSide - ng.height) / 2 - 1;

  const views = [
    { label: "Daily", w: 64 },
    { label: "Weekly", w: 72 },
    { label: "Monthly", w: 80 }
  ];
  const viewsW = views.reduce((sum, v) => sum + v.w, 0) + 7 * (views.length - 1);
  let vx = (W - viewsW) / 2;
  views.forEach((v) => {
    pillBtn(header, v.label, vx, 128, v.w, 26, v.label === "Daily");
    vx += v.w + 7;
  });

  // Content stub + bottom tabs (phone shell)
  const board = card(screen, "Daily board", 16, headerH + 16, W - 32, 220);
  placeText(board, "I'm Excited about:", 16, 16, 20, displayBold, forest, {
    letterSpacing: { unit: "PERCENT", value: -2 }
  });
  placeText(board, "Phone stack — date-nav mirrors web squares.", 16, 52, 13, body, muted);

  const tabs = frame(screen, "Bottom tabs", 0, screen.height - 64, W, 64);
  sidebarGradient(tabs);
  const tabW = (W - 24) / 2;
  ["Dashboard", "Schedule"].forEach((label, i) => {
    const tab = frame(tabs, label, 12 + i * (tabW + 0), 10, tabW, 44);
    tab.cornerRadius = 14;
    tab.fills = i === 0 ? solid(moss) : [];
    const t = placeText(tab, label, 0, 0, 12, bodyBold, white);
    t.x = (tabW - t.width) / 2;
    t.y = (44 - t.height) / 2;
  });
}

function makeScreen(name, w, h, builder) {
  const screen = frame(null, name, 0, 0, w, h);
  screen.clipsContent = true;
  try {
    builder(screen);
    return screen;
  } catch (error) {
    screen.remove();
    throw error;
  }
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

  figma.currentPage.name = "Date-nav squares - Dec 2026 sync";
  figma.currentPage.children
    .filter(
      (node) =>
        node.type === "FRAME" &&
        (node.name.indexOf("Habit /") === 0 ||
          node.name.indexOf("Calendar pickers") === 0 ||
          node.name.indexOf(" ERROR") !== -1)
    )
    .forEach((node) => node.remove());

  // Dashboard frames are wider so the Exercise | Days until | Times this month
  // top-right cluster stays readable (matches ≥900px 3-up slots on main).
  // Date-nav: square buttons hugging the label; no 17.5|65|17.5 columns (PR #103).
  const specs = [
    ["Habit / Dashboard / Daily display", 1680, 980, (s) => buildDashboard(s, false)],
    ["Habit / Dashboard / Daily edit", 1680, 980, (s) => buildDashboard(s, true)],
    ["Habit / Schedule / Daily gaps", 1440, 900, buildScheduleDaily],
    ["Habit / Schedule / Weekly header", 1440, 700, buildScheduleWeekly],
    ["Habit / Android / Daily date-nav", 390, 780, buildAndroidDaily],
    ["Calendar pickers (main)", 1100, 560, buildPickers]
  ];

  const screens = [];
  let x = 80;
  const errors = [];
  specs.forEach((spec) => {
    try {
      const screen = makeScreen(spec[0], spec[1], spec[2], spec[3]);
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
      x += 980;
      screens.push(failed);
    }
  });

  figma.currentPage.selection = screens;
  figma.viewport.scrollAndZoomIntoView(screens);
  if (errors.length) {
    // Surface the first failure clearly for desktop capture.
    figma.closePlugin("FIDELITY ERROR: " + errors[0]);
    return;
  }
  figma.closePlugin("View Wireframe: date-nav squares hugging label (web + Android).");
}

main().catch((error) => {
  figma.closePlugin(error.message || String(error));
});
