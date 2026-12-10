import fs from "node:fs";
import path from "node:path";

const username = process.env.GITHUB_USERNAME || "lexipit3268";
const token = process.env.GITHUB_TOKEN;

if (!token) {
  throw new Error("GITHUB_TOKEN environment variable is required.");
}

const query = `
  query($login: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
            }
          }
        }
      }
    }
  }
`;

const response = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    "User-Agent": "contribution-city-generator",
  },
  body: JSON.stringify({ query, variables: { login: username } }),
});

if (!response.ok) {
  const text = await response.text();
  throw new Error(`GitHub GraphQL error (${response.status}): ${text}`);
}

const payload = await response.json();
if (payload.errors?.length) {
  throw new Error(`GraphQL errors: ${JSON.stringify(payload.errors)}`);
}

const calendar = payload.data?.user?.contributionsCollection?.contributionCalendar;
if (!calendar) {
  throw new Error(`No contribution calendar found for user ${username}`);
}

const weeks = calendar.weeks || [];
const allDays = weeks.flatMap((w) => w.contributionDays || []);
const totalContributions = calendar.totalContributions ?? 0;
const activeDays = allDays.filter((d) => d.contributionCount > 0).length;
const maxCount = Math.max(1, ...allDays.map((d) => d.contributionCount));

function formatTotal(num) {
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1).replace(/\.0$/, "")}K`;
  }
  return String(num);
}

const PALETTE = [
  { top: "#0F294A", left: "#0B1F3A", right: "#08162B" }, // 0
  { top: "#0E4A8A", left: "#0A3678", right: "#072657" }, // tier 1
  { top: "#0284C7", left: "#0369A1", right: "#075985" }, // tier 2
  { top: "#38BDF8", left: "#0EA5E9", right: "#0284C7" }, // tier 3
  { top: "#BAE6FD", left: "#38BDF8", right: "#0EA5E9" }, // tier 4
];

function getTier(count) {
  if (count <= 0) return 0;
  const ratio = count / maxCount;
  if (ratio <= 0.25) return 1;
  if (ratio <= 0.5) return 2;
  if (ratio <= 0.75) return 3;
  return 4;
}

function makeFaces(cx, cy, h, dx, dy) {
  const ty = cy - h;
  const top = `${cx.toFixed(1)},${(ty - dy).toFixed(1)} ${(cx + dx).toFixed(1)},${ty.toFixed(1)} ${cx.toFixed(1)},${(ty + dy).toFixed(1)} ${(cx - dx).toFixed(1)},${ty.toFixed(1)}`;
  const left = `${(cx - dx).toFixed(1)},${ty.toFixed(1)} ${cx.toFixed(1)},${(ty + dy).toFixed(1)} ${cx.toFixed(1)},${(cy + dy).toFixed(1)} ${(cx - dx).toFixed(1)},${cy.toFixed(1)}`;
  const right = `${cx.toFixed(1)},${(ty + dy).toFixed(1)} ${(cx + dx).toFixed(1)},${ty.toFixed(1)} ${(cx + dx).toFixed(1)},${cy.toFixed(1)} ${cx.toFixed(1)},${(cy + dy).toFixed(1)}`;
  return { top, left, right };
}

const dx = 10;
const dy = 5;
const originX = 310;
const originY = 368;

const buildings = [];

// Draw back-to-front for bottom-left (w=0) to top-right (w=52) orientation
for (let w = weeks.length - 1; w >= 0; w--) {
  const days = weeks[w].contributionDays || [];
  for (let d = 0; d < days.length; d++) {
    const count = days[d].contributionCount || 0;
    const tier = getTier(count);
    const colors = PALETTE[tier];

    const h = count === 0 ? 4 : Math.round(8 + Math.pow(count / maxCount, 0.75) * 66);
    const cx = originX + (w + d) * dx;
    const cy = originY + (d - w) * dy;

    const full = makeFaces(cx, cy, h, dx, dy);

    if (count === 0) {
      buildings.push(
        `<g>` +
          `<polygon points="${full.left}" fill="${colors.left}" />` +
          `<polygon points="${full.right}" fill="${colors.right}" />` +
          `<polygon points="${full.top}" fill="${colors.top}" />` +
        `</g>`
      );
    } else {
      const flat = makeFaces(cx, cy, 2, dx, dy);
      const delaySec = ((w * 28 + d * 20) / 1000).toFixed(2);
      const animAttrs = `attributeName="points" dur="7s" begin="${delaySec}s" repeatCount="indefinite" keyTimes="0;0.18;0.82;1" calcMode="spline" keySplines="0.22 1 0.36 1; 0 0 1 1; 0.4 0 0.2 1"`;

      buildings.push(
        `<g>` +
          `<polygon points="${full.left}" fill="${colors.left}">` +
            `<animate ${animAttrs} values="${flat.left};${full.left};${full.left};${flat.left}" />` +
          `</polygon>` +
          `<polygon points="${full.right}" fill="${colors.right}">` +
            `<animate ${animAttrs} values="${flat.right};${full.right};${full.right};${flat.right}" />` +
          `</polygon>` +
          `<polygon points="${full.top}" fill="${colors.top}">` +
            `<animate ${animAttrs} values="${flat.top};${full.top};${full.top};${flat.top}" />` +
          `</polygon>` +
        `</g>`
      );
    }
  }
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 420" width="100%" height="100%" role="img" aria-label="Contribution City for ${username}">
  <defs>
    <linearGradient id="cityBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#061326" />
      <stop offset="55%" stop-color="#0A192F" />
      <stop offset="100%" stop-color="#0D284E" />
    </linearGradient>
    <radialGradient id="glow" cx="70%" cy="45%" r="55%">
      <stop offset="0%" stop-color="#0284C7" stop-opacity="0.26" />
      <stop offset="100%" stop-color="#061326" stop-opacity="0" />
    </radialGradient>
  </defs>

  <rect width="1000" height="420" rx="14" fill="url(#cityBg)" stroke="#0284C7" stroke-opacity="0.45" stroke-width="1.5" />
  <rect width="1000" height="420" rx="14" fill="url(#glow)" />

  <g font-family="Segoe UI, Roboto, Helvetica, Arial, sans-serif">
    <text x="40" y="54" fill="#38BDF8" font-size="13" font-weight="600" letter-spacing="2.2">CONTRIBUTION CITY</text>
    <text x="40" y="102" fill="#FFFFFF" font-size="42" font-weight="800">${formatTotal(totalContributions)}</text>
    <text x="40" y="128" fill="#7DD3FC" font-size="15" font-weight="400">contributions in the last year</text>
    <text x="40" y="168" fill="#93C5FD" font-size="14" font-weight="500">${activeDays} active days</text>
    <text x="40" y="192" fill="#93C5FD" font-size="14" font-weight="500">Busiest day: ${maxCount}</text>
  </g>

  <g>
    ${buildings.join("\n    ")}
  </g>
</svg>
`;

const outDir = path.resolve("dist");
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "contribution-city.svg"), svg, "utf8");
console.log(`Generated dist/contribution-city.svg (${totalContributions} contributions, ${activeDays} active days, max ${maxCount})`);
