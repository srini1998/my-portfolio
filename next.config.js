const { execSync } = require("node:child_process");

// Build facts for the footer status strip (feature 4e). Vercel exposes the
// deployed commit; locally fall back to git, then to "local".
const sha = (() => {
  if (process.env.VERCEL_GIT_COMMIT_SHA)
    return process.env.VERCEL_GIT_COMMIT_SHA.slice(0, 7);
  try {
    return execSync("git rev-parse --short HEAD", { cwd: __dirname })
      .toString()
      .trim();
  } catch {
    return "local";
  }
})();

/** @type {import("next").NextConfig} */
module.exports = {
  outputFileTracingRoot: __dirname,
  turbopack: { root: __dirname },
  env: {
    NEXT_PUBLIC_BUILD_SHA: sha,
    NEXT_PUBLIC_BUILD_DATE: new Date().toISOString().slice(0, 10),
  },
};
