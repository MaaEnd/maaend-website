import fs from "node:fs";

const LATEST_API = "https://api.github.com/repos/MaaEnd/MaaEnd/releases/latest";
const TAG_API = "https://api.github.com/repos/MaaEnd/MaaEnd/releases";

async function fetchRelease() {
  const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
  const RELEASE_TAG = process.env.RELEASE_TAG || "latest";

  if (!RELEASE_TAG !== "latest" && !RELEASE_TAG.startsWith("v")) {
    throw new Error(
      `the \`RELEASE_TAG\` environment is not correct. (Current:${RELEASE_TAG})`
    );
  }

  const FETCH_API =
    RELEASE_TAG === "latest" ? LATEST_API : `${TAG_API}/${RELEASE_TAG}`;

  if (!GITHUB_TOKEN) {
    console.warn(
      "[WARNING] Fetching the GitHub API may fail as the `GITHUB_TOKEN` environment variable is not set. You can set it in `.env` file.\n"
    );
  }

  const res = await fetch(FETCH_API, {
    headers: { Authorization: `Bearer ${GITHUB_TOKEN}` },
  });

  if (!res.ok) {
    throw new Error(
      `Failed to fetch ${FETCH_API} ${res.status}: ${await res.text()}`
    );
  }

  const data = res.json();
  return data;
}

function writeEnvFine(data) {
  fs.writeFileSync(".release_info.json", JSON.stringify(data, null, 4), "utf8");
}

async function main() {
  const data = await fetchRelease();
  writeEnvFine(data);
}

await main();
