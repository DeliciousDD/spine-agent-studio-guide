const palette = {
  ink: "#243959",
  cyan: "#1e76a0",
  mint: "#85dac4",
  light: "#dce9ff",
  orange: "#f3a65c",
  pink: "#e68aab",
};

function line(ctx, points, color, width = 2) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function shape(ctx, points, color) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.strokeStyle = palette.ink;
  ctx.lineWidth = 2;
  ctx.fill();
  ctx.stroke();
}

function roundedBox(ctx, x, y, width, height, radius, color) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fillStyle = color;
  ctx.strokeStyle = palette.ink;
  ctx.lineWidth = 2;
  ctx.fill();
  ctx.stroke();
}

function joint(ctx, [x, y], color, radius = 4) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function drawCharacter(ctx, mode, motion = 0) {
  const parts = mode === "partition";
  const bend = mode === "pose" ? 1 : motion;
  const shoulder = [
    [83, 105],
    [157, 105],
  ];
  const elbow = [
    [61, 136],
    [180, 135 - 13 * bend],
  ];
  const hand = [
    [49, 162],
    [191 + 8 * bend, 161 - 45 * bend],
  ];
  const hip = [
    [103, 165],
    [137, 165],
  ];
  const knee = [
    [99 - 7 * bend, 199],
    [143 + 8 * bend, 201 - 5 * bend],
  ];
  const foot = [
    [96 - 11 * bend, 234],
    [148 + 11 * bend, 234 - 12 * bend],
  ];
  const trunk = [
    [85, 100],
    [155, 100],
    [163, 146],
    [148, 172],
    [92, 172],
    [77, 146],
  ];

  for (const side of [0, 1]) {
    const arm = [shoulder[side], elbow[side], hand[side]];
    const leg = [hip[side], knee[side], foot[side]];
    line(ctx, arm, palette.ink, 21);
    line(ctx, arm, parts ? palette.pink : "#9ebcf0", 16);
    line(ctx, leg, palette.ink, 23);
    line(ctx, leg, parts ? "#d0a2eb" : "#7196c8", 18);
    roundedBox(
      ctx,
      foot[side][0] - 17,
      foot[side][1] - 3,
      34,
      14,
      6,
      palette.ink,
    );
    joint(ctx, hand[side], parts ? palette.orange : palette.ink, 9);
  }

  shape(ctx, trunk, parts ? palette.mint : palette.light);
  roundedBox(ctx, 101, 120, 38, 25, 7, palette.mint);
  joint(ctx, [120, 133], palette.cyan, 5);
  const headY = 42 + motion * 2.5;
  line(
    ctx,
    [
      [120, headY + 4],
      [120, 25],
      [135, 18],
    ],
    palette.ink,
    4,
  );
  joint(ctx, [135, 18], palette.orange, 5);
  roundedBox(ctx, 77, headY, 86, 53, 17, parts ? palette.orange : "#b3e6e1");
  roundedBox(ctx, 90, headY + 14, 60, 23, 10, palette.ink);
  joint(ctx, [106, headY + 25], "#b5fff0", 3);
  joint(ctx, [134, headY + 25], "#b5fff0", 3);

  if (mode === "mesh") {
    const center = [120, 137];
    const ring = [...trunk, trunk[0]];
    line(ctx, ring, palette.cyan, 2);
    for (const vertex of trunk) {
      line(ctx, [vertex, center], palette.cyan, 1.5);
      joint(ctx, vertex, palette.cyan, 3);
    }
    joint(ctx, center, palette.cyan, 3);
  }

  if (mode === "rig" || mode.startsWith("frame")) {
    const mid = [
      [120, 72],
      [120, 105],
      [120, 153],
    ];
    const chains = [mid];
    for (const side of [0, 1]) {
      chains.push([mid[1], shoulder[side], elbow[side], hand[side]]);
      chains.push([mid[2], hip[side], knee[side], foot[side]]);
    }
    for (const chain of chains) {
      line(ctx, chain, "#123a62", 4.5);
      line(ctx, chain, "#68e6cf", 2.5);
      for (const point of chain) joint(ctx, point, "#eafff9", 3.2);
    }
  }
}

function drawDiagram(canvas, mode, motion = 0) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { width, height } = canvas;
  ctx.clearRect(0, 0, width, height);
  const scale = Math.min(width / 240, height / 264);
  ctx.save();
  ctx.translate((width - 240 * scale) / 2, (height - 264 * scale) / 2);
  ctx.scale(scale, scale);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  if (mode === "compare") {
    line(
      ctx,
      [
        [120, 41],
        [120, 231],
      ],
      "#b2c9e7",
    );
    roundedBox(ctx, 41, 57, 46, 37, 8, palette.mint);
    shape(
      ctx,
      [
        [42, 107],
        [87, 107],
        [97, 152],
        [77, 169],
        [45, 169],
        [29, 152],
      ],
      palette.light,
    );
    roundedBox(ctx, 34, 182, 19, 48, 5, palette.orange);
    roundedBox(ctx, 74, 182, 19, 48, 5, palette.pink);
    ctx.translate(106, 29);
    ctx.scale(0.55, 0.8);
    drawCharacter(ctx, "setup");
  } else {
    line(
      ctx,
      [
        [42, 248],
        [198, 248],
      ],
      "#a9bfdd",
    );
    drawCharacter(ctx, mode === "reference" ? "pose" : mode, motion);
  }
  ctx.restore();
}

const framePoses = { "frame-a": -0.48, "frame-b": 0.26, "frame-c": 1.02 };
for (const canvas of document.querySelectorAll("[data-figure]")) {
  const mode = canvas.dataset.figure;
  drawDiagram(canvas, mode, framePoses[mode]);
}

const showcase = document.getElementById("sample-image");
const label = document.getElementById("sample-label");
const caption = document.getElementById("sample-caption");
const controls = document.querySelector(".sample-controls");
const buttons = [...controls.querySelectorAll("button")];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const captions = {
  setup: ["SETUP", "确认各部件的相对位置与层序。"],
  partition: ["PARTITION", "不同颜色表示不同部件的像素归属。"],
  mesh: ["MESH", "图元轮廓及用于变形的三角形网格。"],
  rig: ["RIG", "线条连接骨骼，圆点表示关节。"],
  idle: ["IDLE", "用两个关节的轻微摆动演示循环。"],
};
let activeFrame = 0;

function animateIdle(time) {
  drawDiagram(showcase, "idle", Math.sin(time / 640) * 0.25);
  if (!reducedMotion.matches) activeFrame = requestAnimationFrame(animateIdle);
}

controls.hidden = false;
for (const button of buttons) {
  button.addEventListener("click", () => {
    const mode = button.dataset.sample;
    const [nextLabel, nextCaption] = captions[mode];
    cancelAnimationFrame(activeFrame);
    drawDiagram(showcase, mode);
    label.textContent = nextLabel;
    caption.textContent = nextCaption;
    showcase.setAttribute("aria-label", nextCaption);
    if (mode === "idle" && !reducedMotion.matches) {
      activeFrame = requestAnimationFrame(animateIdle);
    }
    for (const option of buttons) {
      option.setAttribute("aria-pressed", String(option === button));
    }
  });
}
