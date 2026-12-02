const routeControls = document.querySelector(".split-buttons");
const routeButtons = [...routeControls.querySelectorAll("button")];
const partitionNode = document.getElementById("partition-node");
const routeNote = document.getElementById("route-note");
const partitionLabel = document.getElementById("partition-label");
const stageLinks = [...document.querySelectorAll(".stage-rail a")];

const entryRoutes = {
  image: {
    start: "#stage-partition",
    partition: "确认像素归属",
    note: "原图建项后，从「部件分区」开始。确认像素归属后继续重绘。",
  },
  psd: {
    start: "#stage-redraw",
    partition: "已有图层 · 跳过",
    note: "PSD 复用已有图层，从「重绘与补齐」的组装审查开始。",
  },
  spine: {
    start: "#stage-animation",
    partition: "已有绑定 · 跳过",
    note: "Spine ZIP 已载入 Setup、网格、骨架和权重，从「动画生成」开始。",
  },
};

function showRoute(key) {
  const route = entryRoutes[key];
  partitionNode.classList.toggle("is-skipped", key !== "image");
  partitionLabel.textContent = route.partition;
  routeNote.textContent = route.note;
  for (const link of stageLinks) {
    if (link.hash === route.start) link.setAttribute("aria-current", "step");
    else link.removeAttribute("aria-current");
  }
  for (const option of routeButtons) {
    option.setAttribute("aria-pressed", String(option.dataset.route === key));
  }
}

routeControls.hidden = false;
for (const button of routeButtons) {
  button.addEventListener("click", () => showRoute(button.dataset.route));
}
showRoute("image");

const siteHeader = document.querySelector(".site-header");
const stageNav = document.getElementById("stage-nav");

function updateNavigationOffsets() {
  const root = document.documentElement.style;
  root.setProperty("--site-header-height", siteHeader.offsetHeight + "px");
  root.setProperty("--stage-nav-height", stageNav.offsetHeight + "px");
}

const navigationResize = new ResizeObserver(updateNavigationOffsets);
navigationResize.observe(siteHeader);
navigationResize.observe(stageNav);
updateNavigationOffsets();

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
