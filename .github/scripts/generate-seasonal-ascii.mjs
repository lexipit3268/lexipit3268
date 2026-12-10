import fs from "node:fs";
import path from "node:path";

function getVietnamDate() {
  const now = new Date();
  const vnString = now.toLocaleString("en-US", { timeZone: "Asia/Ho_Chi_Minh" });
  return new Date(vnString);
}

function getSeasonConfig(month) {
  // month is 1..12
  if (month >= 2 && month <= 4) {
    return {
      key: "spring",
      label: "SPRING · BLOSSOM",
      accent: "#F9A8D4",
      secondary: "#38BDF8",
      treeColor: "#F472B6",
      trunkColor: "#64748B",
      hillColor: "#1E3A5F",
      particles: ["*", "✿", "❀", "·", "."],
      particleColors: ["#F9A8D4", "#FBCFE8", "#38BDF8", "#BAE6FD"],
      direction: "drift",
      treeArt: [
        "          . * .  ✿        ",
        "       * ✿  *  ❀  *       ",
        "      ✿ * \\ | / * ✿       ",
        "        *  \\|/  *         ",
        "           |||            ",
        "           |||            ",
      ],
    };
  }
  if (month >= 5 && month <= 7) {
    return {
      key: "summer",
      label: "SUMMER · FIREFLIES",
      accent: "#FDE047",
      secondary: "#38BDF8",
      treeColor: "#2DD4BF",
      trunkColor: "#64748B",
      hillColor: "#0F3D5E",
      particles: ["✦", "·", "*", "+"],
      particleColors: ["#FDE047", "#FEF08A", "#38BDF8", "#7DD3FC"],
      direction: "float",
      treeArt: [
        "         .~~~~~.          ",
        "       .~~~~~~~~~.        ",
        "      ~~~~~~~~~~~~~       ",
        "       '~~~\\|/~~~'        ",
        "           |||            ",
        "           |||            ",
      ],
    };
  }
  if (month >= 8 && month <= 10) {
    return {
      key: "autumn",
      label: "AUTUMN · FALLING LEAVES",
      accent: "#FBBF24",
      secondary: "#FB923C",
      treeColor: "#F59E0B",
      trunkColor: "#78716C",
      hillColor: "#1E3A5F",
      particles: ["~", ",", "'", "*", "·"],
      particleColors: ["#FBBF24", "#F59E0B", "#FB923C", "#FDE68A"],
      direction: "fall",
      treeArt: [
        "         ,~~~'~~~.        ",
        "       ~'  ,   ~  '~      ",
        "      ~  '  \\|/  ,  ~     ",
        "        '~~~\\|/~~~'       ",
        "            |||           ",
        "            |||           ",
      ],
    };
  }
  return {
    key: "winter",
    label: "WINTER · SNOWFALL",
    accent: "#E0F2FE",
    secondary: "#38BDF8",
    treeColor: "#7DD3FC",
    trunkColor: "#64748B",
    hillColor: "#173459",
    particles: ["*", "·", "+", "❄", "."],
    particleColors: ["#FFFFFF", "#E0F2FE", "#BAE6FD", "#38BDF8"],
    direction: "fall",
    treeArt: [
      "            *             ",
      "           /.\\            ",
      "          /..'\\           ",
      "         /'.'..'\\         ",
      "        /..'*'..\\'        ",
      "           |||            ",
    ],
  };
}

// Deterministic PRNG so particle layout is balanced and reproducible
function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const vnDate = getVietnamDate();
const month = vnDate.getMonth() + 1;
const season = getSeasonConfig(month);
const rand = seededRandom(month * 1337 + 42);

// Window bounds inside 1000x280 SVG: x=42..562, y=38..236
const winX = 42;
const winY = 38;
const winW = 520;
const winH = 198;

const particleElements = [];
const particleCount = 24;

for (let i = 0; i < particleCount; i++) {
  const char = season.particles[i % season.particles.length];
  const color = season.particleColors[i % season.particleColors.length];
  const startX = Math.round(winX + 16 + rand() * (winW - 32));
  const dur = (4.2 + rand() * 4.5).toFixed(2);
  const begin = (-rand() * 7).toFixed(2);
  const fontSize = char === "❄" || char === "✿" || char === "❀" ? 13 : 14;

  let startY;
  let endX;
  let endY;

  if (season.direction === "float") {
    startY = winY + winH - 12;
    endX = startX + Math.round((rand() - 0.5) * 44);
    endY = winY + 14;
  } else {
    startY = winY + 8;
    endX = startX + Math.round(14 + rand() * 34);
    endY = winY + winH - 8;
  }

  particleElements.push(
    `<text x="0" y="0" fill="${color}" font-size="${fontSize}" opacity="0.9">${char}` +
      `<animateTransform attributeName="transform" type="translate" from="${startX} ${startY}" to="${endX} ${endY}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite" />` +
      `<animate attributeName="opacity" values="0;0.95;0.95;0" keyTimes="0;0.15;0.82;1" dur="${dur}s" begin="${begin}s" repeatCount="indefinite" />` +
    `</text>`
  );
}

const steamElements = [
  { x: 856, delay: "0s", dur: "2.8s", char: "(" },
  { x: 866, delay: "-0.9s", dur: "3.1s", char: ")" },
  { x: 861, delay: "-1.8s", dur: "2.6s", char: "~" },
].map(
  (s) =>
    `<text x="${s.x}" y="168" fill="#7DD3FC" font-size="14" opacity="0">${s.char}` +
      `<animateTransform attributeName="transform" type="translate" from="0 0" to="4 -26" dur="${s.dur}" begin="${s.delay}" repeatCount="indefinite" />` +
      `<animate attributeName="opacity" values="0;0.85;0" keyTimes="0;0.45;1" dur="${s.dur}" begin="${s.delay}" repeatCount="indefinite" />` +
    `</text>`
);

const treeLines = season.treeArt
  .map(
    (line, idx) =>
      `<text x="305" y="${142 + idx * 14}" fill="${season.treeColor}" font-size="13" xml:space="preserve">${line}</text>`
  )
  .join("\n      ");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 280" width="100%" height="100%" role="img" aria-label="Seasonal Developer Window - ${season.label}">
  <defs>
    <linearGradient id="cardBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#061326" />
      <stop offset="55%" stop-color="#0A192F" />
      <stop offset="100%" stop-color="#0D284E" />
    </linearGradient>
    <linearGradient id="winSky" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#040E1D" />
      <stop offset="100%" stop-color="#0A2342" />
    </linearGradient>
    <clipPath id="windowClip">
      <rect x="${winX + 6}" y="${winY + 6}" width="${winW - 12}" height="${winH - 12}" rx="4" />
    </clipPath>
  </defs>

  <rect width="1000" height="280" rx="14" fill="url(#cardBg)" stroke="#0284C7" stroke-opacity="0.45" stroke-width="1.5" />

  <g font-family="JetBrains Mono, Consolas, Courier New, monospace">
    <!-- Top Status Bar -->
    <text x="42" y="25" fill="#38BDF8" font-size="11.5" font-weight="600" letter-spacing="1.6">SEASON // ${season.label}</text>
    <text x="958" y="25" text-anchor="end" fill="#64748B" font-size="11.5" letter-spacing="1">CAN THO, VN · UTC+7</text>

    <!-- Cozy Window Scene -->
    <rect x="${winX}" y="${winY}" width="${winW}" height="${winH}" rx="8" fill="url(#winSky)" stroke="#0284C7" stroke-opacity="0.65" stroke-width="1.5" />
    <line x1="${winX + winW / 2}" y1="${winY}" x2="${winX + winW / 2}" y2="${winY + winH}" stroke="#0284C7" stroke-opacity="0.25" stroke-width="1.2" />
    <line x1="${winX}" y1="${winY + winH / 2 + 12}" x2="${winX + winW}" y2="${winY + winH / 2 + 12}" stroke="#0284C7" stroke-opacity="0.25" stroke-width="1.2" />

    <g clip-path="url(#windowClip)">
      <!-- Moon & Distant Stars -->
      <text x="86" y="72" fill="#BAE6FD" font-size="15" xml:space="preserve">  _..</text>
      <text x="86" y="86" fill="#BAE6FD" font-size="15" xml:space="preserve"> /   )</text>
      <text x="86" y="100" fill="#BAE6FD" font-size="15" xml:space="preserve"> \__/</text>
      <text x="205" y="68" fill="#7DD3FC" font-size="12">·   ✦       ·</text>
      <text x="420" y="74" fill="#7DD3FC" font-size="12">·      ✦   ·</text>

      <!-- Distant Hills -->
      <text x="52" y="198" fill="${season.hillColor}" font-size="13" xml:space="preserve">      /\\          /\\        /\\__        /\\</text>
      <text x="52" y="212" fill="${season.hillColor}" font-size="13" xml:space="preserve">  ___/  \\___  ___/  \\__  __/    \\___ __/  \\___</text>
      <text x="52" y="226" fill="#0F294A" font-size="13" xml:space="preserve">~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~</text>

      <!-- Seasonal Tree -->
      ${treeLines}

      <!-- Animated Seasonal Particles -->
      ${particleElements.join("\n      ")}
    </g>

    <!-- Developer Desk Scene -->
    <g fill="#E2E8F0" font-size="13" xml:space="preserve">
      <!-- Monitor -->
      <text x="605" y="74" fill="#38BDF8">  +-----------------------------+</text>
      <text x="605" y="90" fill="#38BDF8">  |</text>
      <text x="629" y="90" fill="#7DD3FC">const dev = "lexipit3268";</text>
      <text x="845" y="90" fill="#38BDF8">|</text>

      <text x="605" y="106" fill="#38BDF8">  |</text>
      <text x="629" y="106" fill="#93C5FD">status: "building"</text>
      <text x="845" y="106" fill="#38BDF8">|</text>

      <text x="605" y="122" fill="#38BDF8">  |</text>
      <text x="629" y="122" fill="#BAE6FD">&gt; ready_</text>
      <text x="845" y="122" fill="#38BDF8">|</text>

      <text x="605" y="138" fill="#38BDF8">  +-----------------------------+</text>
      <text x="605" y="154" fill="#0284C7">               |   |</text>
      <text x="605" y="170" fill="#0284C7">            ___|___|___</text>

      <!-- Blinking Cursor Accent -->
      <rect x="694" y="112" width="8" height="12" fill="#38BDF8">
        <animate attributeName="opacity" values="1;0;1" dur="1.1s" repeatCount="indefinite" />
      </rect>

      <!-- Coffee Mug -->
      <text x="844" y="182" fill="#7DD3FC"> .---.</text>
      <text x="844" y="196" fill="#38BDF8"> |   |)</text>
      <text x="844" y="210" fill="#0284C7"> '---'</text>

      <!-- Keyboard & Desk Surface -->
      <text x="605" y="196" fill="#94A3B8">    [===================]  (_)</text>
      <text x="588" y="224" fill="#0284C7">============================================</text>
    </g>

    <!-- Animated Coffee Steam -->
    ${steamElements.join("\n    ")}

    <!-- Bottom Caption -->
    <text x="42" y="260" fill="#64748B" font-size="11">Auto-updated daily via GitHub Actions · ${season.key.toUpperCase()} MODE</text>
    <text x="958" y="260" text-anchor="end" fill="#38BDF8" font-size="11">@lexipit3268</text>
  </g>
</svg>
`;

const outDir = path.resolve("dist");
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "seasonal-ascii.svg"), svg, "utf8");
console.log(`Generated dist/seasonal-ascii.svg for ${season.key} (month ${month})`);
