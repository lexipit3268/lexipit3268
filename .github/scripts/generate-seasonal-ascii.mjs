import fs from "node:fs";
import path from "node:path";

function getVietnamDate() {
  const now = new Date();
  const vnString = now.toLocaleString("en-US", { timeZone: "Asia/Ho_Chi_Minh" });
  return new Date(vnString);
}

function getSeasonConfig(month) {
  if (month >= 2 && month <= 4) {
    return {
      key: "spring",
      label: "SPRING · BLOSSOM",
      particles: ["✿", "❀", "*", "·", "."],
      particleColors: ["#F472B6", "#F9A8D4", "#38BDF8", "#7DD3FC"],
      direction: "drift",
      mountainColor: "#0284C7",
      groundColor: "#0EA5E9",
      trunkColor: "#64748B",
      canopyColor: "#F472B6",
      shrubColor: "#38BDF8",
      tallTree: [
        "          . * ✿ . * .          ",
        "       ✿ * . \\ | / . * ❀       ",
        "     * . ❀  \\ \\|/ /  ✿ . *     ",
        "    ✿ * \\  ' \\ | / '  / * ❀    ",
        "     * . \\  * \\|/ *  / . *     ",
        "       '  \\___|||___/  '       ",
        "              |||              ",
        "              |||              ",
        "             /|||\\             ",
        "           _/ ||| \\_           ",
      ],
      midTree: [
        "       . ✿ * .       ",
        "     * ❀ \\|/ ✿ *     ",
        "    ✿  * \\|/ *  ❀    ",
        "      '---|||---'    ",
        "          |||        ",
        "         /|||\\       ",
      ],
      shrubLeft: [
        "   .✿*❀.    ,✿,   ",
        "  (❀*✿*❀)  (✿*❀)  ",
        " ,,\\|/|/,,,,\\|/,, ",
      ],
      shrubRight: [
        "    .❀*✿.      .✿.   ",
        "   (✿*❀*✿)   .(❀*✿). ",
        " ,,,\\|/|/,,,,,\\|/|/,,",
      ],
    };
  }
  if (month >= 5 && month <= 7) {
    return {
      key: "summer",
      label: "SUMMER · FIREFLIES",
      particles: ["✦", "·", "*", "+"],
      particleColors: ["#FACC15", "#FDE047", "#38BDF8", "#7DD3FC"],
      direction: "float",
      mountainColor: "#0284C7",
      groundColor: "#0EA5E9",
      trunkColor: "#64748B",
      canopyColor: "#2DD4BF",
      shrubColor: "#38BDF8",
      tallTree: [
        "          .~~~~~~~~~.          ",
        "       .~~~~~~~~~~~~~~~.       ",
        "     ~~~~~~~~~~~~~~~~~~~~~     ",
        "    ~~~~~~\\  \\ | /  /~~~~~~    ",
        "     ~~~~~~\\  \\|/  /~~~~~~     ",
        "       '~~~~\\__|||__/~~~~'     ",
        "              |||              ",
        "              |||              ",
        "             /|||\\             ",
        "           _/ ||| \\_           ",
      ],
      midTree: [
        "       .~~~~~.       ",
        "     .~~~~~~~~~.     ",
        "    ~~~~\\ | /~~~~    ",
        "     '---|||---'     ",
        "         |||         ",
        "        /|||\\        ",
      ],
      shrubLeft: [
        "  \\|/  \\|//   ,~~~, ",
        "  \\|/  \\|/   (~~~~~)",
        " ,,|,,,,|,,,,,\\|/|/,",
      ],
      shrubRight: [
        "   .~~~~.    \\|//  \\|/",
        "  (~~~~~~)   \\|/   \\|/",
        " ,,\\|/|/,,,,,,|,,,,,|,",
      ],
    };
  }
  if (month >= 8 && month <= 10) {
    return {
      key: "autumn",
      label: "AUTUMN · FALLING LEAVES",
      particles: ["~", ",", "'", "*", "·"],
      particleColors: ["#FBBF24", "#F59E0B", "#FB923C", "#38BDF8"],
      direction: "fall",
      mountainColor: "#0284C7",
      groundColor: "#0EA5E9",
      trunkColor: "#78716C",
      canopyColor: "#F59E0B",
      shrubColor: "#FBBF24",
      tallTree: [
        "          ,~~~'~'~~~.          ",
        "       ~'  ,  ~  '  ~'~        ",
        "     ~  '  \\  \\|/  /  ,  ~     ",
        "    '  ~  , \\  |  / ,  ~  '    ",
        "      ~  '   \\ | /   '  ~      ",
        "        '~~~~~|||~~~~~'        ",
        "              |||              ",
        "              |||              ",
        "             /|||\\             ",
        "           _/ ||| \\_           ",
      ],
      midTree: [
        "       ,~~~'~~~.     ",
        "     ~'  ,   '  '~   ",
        "    ~  ' \\ | / ,  ~  ",
        "      '---|||---'    ",
        "          |||        ",
        "         /|||\\       ",
      ],
      shrubLeft: [
        "   ,~'~,.    ,'~',   ",
        "  (~','~)   (~,~'~)  ",
        " ,,\\|/|/,,,,,\\|/,,,' ",
      ],
      shrubRight: [
        "    ,~'~,.     ,'~', ",
        "   (~',~'~)  .(~','~)",
        " ,,,\\|/|/,,,,,\\|/|/,,",
      ],
    };
  }
  return {
    key: "winter",
    label: "WINTER · SNOWFALL",
    particles: ["*", "·", "+", "❄", "."],
    particleColors: ["#BAE6FD", "#7DD3FC", "#38BDF8", "#0284C7"],
    direction: "fall",
    mountainColor: "#1E40AF",
    groundColor: "#0284C7",
    trunkColor: "#64748B",
    canopyColor: "#38BDF8",
    shrubColor: "#7DD3FC",
    tallTree: [
      "               *               ",
      "              /.\\              ",
      "             /..'\\             ",
      "            /'.'..'\\           ",
      "           /..'..'..'\\         ",
      "          /'.'.'*'.'.'\\        ",
      "         /..'..'..'..'..\\      ",
      "        /'.'*'.'.'.'*'.'.\\     ",
      "       /..'..'..'..'..'..'\\    ",
      "              |||              ",
      "              |||              ",
      "             /|||\\             ",
    ],
    midTree: [
      "          *          ",
      "         /.\\         ",
      "        /..'\\        ",
      "       /'.'*'\\       ",
      "      /..'..'..\\     ",
      "     /'.'*'.'.'.\\    ",
      "         |||         ",
      "        /|||\\        ",
    ],
    shrubLeft: [
      "    .*.*.      .*.   ",
      "   (*.*.*)   (*.*.*) ",
      " ,,\\|/|/,,,,,\\|/|/,, ",
    ],
    shrubRight: [
      "    .*.*.     \\|//   ",
      "   (*.*.*)    \\|/  .*",
      " ,,,\\|/|/,,,,,,|,,,*,",
    ],
  };
}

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
const rand = seededRandom(month * 1337 + 99);

const width = 1000;
const height = 360;

const particleElements = [];
const particleCount = 34;

for (let i = 0; i < particleCount; i++) {
  const char = season.particles[i % season.particles.length];
  const color = season.particleColors[i % season.particleColors.length];
  const startX = Math.round(20 + rand() * (width - 40));
  const dur = (4.5 + rand() * 5.0).toFixed(2);
  const begin = (-rand() * 8).toFixed(2);
  const fontSize = char === "❄" || char === "✿" || char === "❀" ? 15 : 16;

  let startY;
  let endX;
  let endY;

  if (season.direction === "float") {
    startY = height - 24;
    endX = startX + Math.round((rand() - 0.5) * 60);
    endY = 20;
  } else {
    startY = 12;
    endX = startX + Math.round(20 + rand() * 48);
    endY = height - 18;
  }

  particleElements.push(
    `<text x="0" y="0" fill="${color}" font-size="${fontSize}" opacity="0.9">${char}` +
      `<animateTransform attributeName="transform" type="translate" from="${startX} ${startY}" to="${endX} ${endY}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite" />` +
      `<animate attributeName="opacity" values="0;0.95;0.95;0" keyTimes="0;0.15;0.82;1" dur="${dur}s" begin="${begin}s" repeatCount="indefinite" />` +
    `</text>`
  );
}

function renderLines(lines, x, startY, lineHeight, color, fontSize = 14) {
  return lines
    .map(
      (line, idx) =>
        `<text x="${x}" y="${startY + idx * lineHeight}" fill="${color}" font-size="${fontSize}" xml:space="preserve">${line}</text>`
    )
    .join("\n    ");
}

const tallTreeY = 312 - season.tallTree.length * 16;
const midTreeY = 312 - season.midTree.length * 16;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" height="100%" role="img" aria-label="Seasonal ASCII Landscape - ${season.label}">
  <g font-family="JetBrains Mono, Consolas, Courier New, monospace">
    <!-- Crescent Moon & Stars -->
    <text x="95" y="64" fill="#7DD3FC" font-size="16" xml:space="preserve">  _..</text>
    <text x="95" y="82" fill="#7DD3FC" font-size="16" xml:space="preserve"> /   )</text>
    <text x="95" y="100" fill="#7DD3FC" font-size="16" xml:space="preserve"> \\__/</text>
    <text x="270" y="54" fill="#38BDF8" font-size="14" xml:space="preserve">·    ✦         ·</text>
    <text x="530" y="70" fill="#7DD3FC" font-size="14" xml:space="preserve">·       ✦    ·</text>
    <text x="810" y="56" fill="#38BDF8" font-size="14" xml:space="preserve">·   ✦      ·</text>

    <!-- Distant Layered Mountains -->
    <text x="24" y="254" fill="${season.mountainColor}" fill-opacity="0.55" font-size="14" xml:space="preserve">          /\\                /\\__                  /\\              /\\__</text>
    <text x="24" y="272" fill="${season.mountainColor}" fill-opacity="0.65" font-size="14" xml:space="preserve">     /\\  /  \\    /\\        /    \\    /\\__        /  \\    /\\      /    \\</text>
    <text x="24" y="290" fill="${season.mountainColor}" fill-opacity="0.75" font-size="14" xml:space="preserve"> ___/  \\/    \\__/  \\______/      \\__/    \\______/    \\__/  \\____/      \\___</text>

    <!-- Flora: Left Shrubs, Tall Tree, Mid Tree, Right Shrubs -->
    ${renderLines(season.shrubLeft, 36, 266, 15, season.shrubColor, 13.5)}
    ${renderLines(season.tallTree, 240, tallTreeY, 16, season.canopyColor, 14.5)}
    ${renderLines(season.midTree, 635, midTreeY, 16, season.canopyColor, 14.5)}
    ${renderLines(season.shrubRight, 795, 266, 15, season.shrubColor, 13.5)}

    <!-- Couple Walking Together (Male & Female) -->
    <g font-size="14" xml:space="preserve">
      <text x="515" y="264" fill="#BAE6FD">  O  </text>
      <text x="558" y="264" fill="#F9A8D4"> ,o, </text>
      <text x="515" y="281" fill="#BAE6FD"> /|\\</text>
      <text x="548" y="281" fill="#E2E8F0">--</text>
      <text x="564" y="281" fill="#F9A8D4">/|\\ </text>
      <text x="515" y="298" fill="#BAE6FD"> / \\ </text>
      <text x="558" y="298" fill="#F9A8D4"> /_\\ </text>
    </g>

    <!-- Ground Horizon & Grass Tufts -->
    <text x="16" y="314" fill="${season.groundColor}" fill-opacity="0.7" font-size="13.5" xml:space="preserve">~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~</text>
    <text x="28" y="334" fill="${season.shrubColor}" fill-opacity="0.6" font-size="13" xml:space="preserve">  ,,   ,,,     ''    ,,,     ,,     ''    ,,,      ,,    '''     ,,,      ,,     ''    ,,,     ,,</text>

    <!-- Animated Seasonal Particles -->
    ${particleElements.join("\n    ")}
  </g>
</svg>
`;

const outDir = path.resolve("dist");
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "seasonal-ascii.svg"), svg, "utf8");
console.log(`Generated dist/seasonal-ascii.svg for ${season.key} (month ${month})`);
