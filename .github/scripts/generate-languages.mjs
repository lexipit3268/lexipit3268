import fs from "node:fs";
import path from "node:path";

const username = process.env.GITHUB_USERNAME || "lexipit3268";
const token = process.env.GITHUB_TOKEN;

if (!token) {
  throw new Error("GITHUB_TOKEN environment variable is required.");
}

const EXCLUDED_LANGUAGES = new Set(["rich text format"]);

const query = `
  query($login: String!) {
    user(login: $login) {
      repositories(first: 100, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC) {
        nodes {
          name
          languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
            edges {
              size
              node {
                name
                color
              }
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
    "User-Agent": "language-stack-generator",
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

const repos = payload.data?.user?.repositories?.nodes || [];
const totals = new Map();

for (const repo of repos) {
  const edges = repo?.languages?.edges || [];
  for (const edge of edges) {
    const name = edge?.node?.name;
    const size = edge?.size || 0;
    if (!name || size <= 0) continue;
    if (EXCLUDED_LANGUAGES.has(name.toLowerCase())) continue;

    const prev = totals.get(name) || {
      name,
      color: edge.node.color || "#38BDF8",
      size: 0,
    };
    prev.size += size;
    totals.set(name, prev);
  }
}

const sorted = Array.from(totals.values()).sort((a, b) => b.size - a.size);
const totalBytes = sorted.reduce((acc, item) => acc + item.size, 0) || 1;
const topLangs = sorted.slice(0, 5).map((item) => {
  const pct = (item.size / totalBytes) * 100;
  return {
    ...item,
    pct,
    pctLabel: pct >= 1 ? `${Math.round(pct)}%` : `${pct.toFixed(1)}%`,
  };
});

const barX = 330;
const barMaxW = 620;
const startY = 96;
const rowGap = 36;

const rows = topLangs.map((lang, idx) => {
  const y = startY + idx * rowGap;
  const barW = Math.max(10, Math.round((lang.pct / 100) * barMaxW));
  const delay = (idx * 0.12).toFixed(2);

  return `
    <g>
      <circle cx="48" cy="${y}" r="5.5" fill="${lang.color}" />
      <text x="66" y="${y + 5}" fill="#E2E8F0" font-size="15" font-weight="600">${lang.name}</text>
      <text x="308" y="${y + 5}" text-anchor="end" fill="#7DD3FC" font-size="14" font-weight="600">${lang.pctLabel}</text>
      <rect x="${barX}" y="${y - 7}" width="${barMaxW}" height="14" rx="7" fill="#0F294A" />
      <rect x="${barX}" y="${y - 7}" width="${barW}" height="14" rx="7" fill="${lang.color}">
        <animate attributeName="width" from="0" to="${barW}" dur="0.9s" begin="${delay}s" fill="freeze" calcMode="spline" keySplines="0.22 1 0.36 1" keyTimes="0;1" />
      </rect>
    </g>`;
});

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 280" width="100%" height="100%" role="img" aria-label="Language Stack for ${username}">
  <defs>
    <linearGradient id="langBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#061326" />
      <stop offset="55%" stop-color="#0A192F" />
      <stop offset="100%" stop-color="#0D284E" />
    </linearGradient>
  </defs>

  <rect width="1000" height="280" rx="14" fill="url(#langBg)" stroke="#0284C7" stroke-opacity="0.45" stroke-width="1.5" />

  <g font-family="Segoe UI, Roboto, Helvetica, Arial, sans-serif">
    <text x="40" y="42" fill="#38BDF8" font-size="13" font-weight="700" letter-spacing="2.2">LANGUAGE STACK</text>
    <text x="40" y="64" fill="#7DD3FC" font-size="13" font-weight="400">Repository-weighted technologies (excluding RTF)</text>
    <text x="942" y="44" text-anchor="end" fill="#38BDF8" font-family="JetBrains Mono, Consolas, monospace" font-size="13" font-weight="600">&gt; stack.scan</text>
    <rect x="948" y="33" width="8" height="13" fill="#38BDF8">
      <animate attributeName="opacity" values="1;0;1" dur="1.1s" repeatCount="indefinite" />
    </rect>

    ${rows.join("\n")}
  </g>
</svg>
`;

const outDir = path.resolve("dist");
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "language-stack.svg"), svg, "utf8");
console.log(`Generated dist/language-stack.svg (${topLangs.map((l) => `${l.name}:${l.pctLabel}`).join(", ")})`);
