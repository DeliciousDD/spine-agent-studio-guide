const sampleCaptions = {
  reference: "兔帽男的角色参考原图，用来核对姿势、比例和遮挡。",
  partition: "来自兔帽男分区工程，颜色标记各部件的像素归属。",
  redraw: "左为参考原图，右为 Setup 组装，可对照位置、比例和接缝。",
  mesh: "Aligned v3 的实际网格拓扑，线条显示轮廓和三角连线。",
  rig: "Aligned v3 的骨骼连线与关节点。",
  skin: "历史工程的抬臂试摆，用来检查肩部和袖管的蒙皮形变。",
  animation: "历史工程的 Idle 样例，30 fps、4 秒循环，由项目数据离线渲染。",
};

const sampleImage = document.getElementById("sample-image");
const sampleLabel = document.getElementById("sample-label");
const sampleCaption = document.getElementById("sample-caption");
const sampleControls = document.querySelector(".sample-controls");
const sampleButtons = [...sampleControls.querySelectorAll("button")];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function showSample(button) {
  const stage = button.dataset.sample;
  const stageImage = document.querySelector(`#stage-${stage} figure img`);
  const animation = button.dataset.animatedSrc;
  const showAnimation = animation && !reducedMotion.matches;
  sampleImage.src = showAnimation ? animation : stageImage.src;
  sampleImage.alt = showAnimation ? "兔帽男的 Idle 循环预览" : stageImage.alt;
  sampleLabel.textContent = button.textContent.trim();
  sampleCaption.textContent =
    sampleCaptions[stage] +
    (animation && !showAnimation ? "当前显示静态帧。" : "");
  for (const option of sampleButtons) {
    option.setAttribute("aria-pressed", String(option === button));
  }
}

sampleControls.hidden = false;
for (const button of sampleButtons) {
  button.addEventListener("click", () => showSample(button));
}
reducedMotion.addEventListener("change", () => {
  const selectedAnimation = sampleControls.querySelector(
    "[data-animated-src][aria-pressed='true']",
  );
  if (selectedAnimation) showSample(selectedAnimation);
});

const routeControls = document.querySelector(".split-buttons");
const routeButtons = [...routeControls.querySelectorAll("button")];
const partitionNode = document.getElementById("partition-node");
const routeNote = document.getElementById("route-note");
const partitionLabel = document.getElementById("partition-label");
const stageLinks = [...document.querySelectorAll(".stage-rail a")];
const stageCards = stageLinks.map((link) =>
  document.getElementById(link.hash.slice(1)),
);

const entryRoutes = {
  image: {
    partition: "确认像素归属",
    note: "原图建项后，从「部件分区」开始。确认像素归属后继续重绘。",
  },
  psd: {
    partition: "已有图层 · 跳过",
    note: "PSD 复用已有图层，从「重绘与补齐」的组装审查开始。",
  },
  spine: {
    partition: "已有绑定 · 跳过",
    note: "Spine ZIP 已载入 Setup、网格、骨架和权重，从「动画生成」开始。",
  },
};

function showRoute(key) {
  const route = entryRoutes[key];
  partitionNode.classList.toggle("is-skipped", key !== "image");
  partitionLabel.textContent = route.partition;
  routeNote.textContent = route.note;
  for (const option of routeButtons) {
    option.setAttribute("aria-pressed", String(option.dataset.route === key));
  }
  scheduleCurrentStage();
}

const siteHeader = document.querySelector(".site-header");
const stageNav = document.getElementById("stage-nav");
const stageDetails = document.querySelector(".stage-details");
let currentStage = -1;
let stageUpdateFrame = 0;

function updateCurrentStage() {
  stageUpdateFrame = 0;
  // Match the area just below the sticky rail, including the anchor landing gap.
  const readingPosition = stageNav.getBoundingClientRect().bottom + 24;
  const stageBounds = stageDetails.getBoundingClientRect();
  let nextStage = -1;
  if (
    readingPosition >= stageBounds.top &&
    readingPosition < stageBounds.bottom
  ) {
    for (const [index, card] of stageCards.entries()) {
      if (card.getBoundingClientRect().top > readingPosition) break;
      nextStage = index;
    }
  }
  if (nextStage === currentStage) return;
  stageLinks[currentStage]?.removeAttribute("aria-current");
  stageCards[currentStage]?.classList.remove("is-current");
  currentStage = nextStage;
  stageLinks[currentStage]?.setAttribute("aria-current", "step");
  stageCards[currentStage]?.classList.add("is-current");
}

function scheduleCurrentStage() {
  if (!stageUpdateFrame) {
    stageUpdateFrame = requestAnimationFrame(updateCurrentStage);
  }
}

function updateNavigationOffsets() {
  const root = document.documentElement.style;
  root.setProperty("--site-header-height", siteHeader.offsetHeight + "px");
  root.setProperty("--stage-nav-height", stageNav.offsetHeight + "px");
  scheduleCurrentStage();
}

const navigationResize = new ResizeObserver(updateNavigationOffsets);
navigationResize.observe(siteHeader);
navigationResize.observe(stageNav);
navigationResize.observe(stageDetails);
updateNavigationOffsets();
window.addEventListener("scroll", scheduleCurrentStage, { passive: true });
window.addEventListener("resize", scheduleCurrentStage);
window.addEventListener("pageshow", scheduleCurrentStage);

routeControls.hidden = false;
for (const button of routeButtons) {
  button.addEventListener("click", () => showRoute(button.dataset.route));
}
showRoute("image");

const copyButton = document.querySelector("[data-copy]");
const copyStatus = document.getElementById("copy-status");
const commands = document.getElementById(copyButton.dataset.copy);
copyButton.hidden = false;
copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(commands.textContent.trim());
    copyStatus.textContent = "已复制启动命令。";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(commands);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copyStatus.textContent = "已选中命令，按 Ctrl+C 复制。";
  }
});
