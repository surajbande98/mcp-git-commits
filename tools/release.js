#!/usr/bin/env node

const { execSync } = require("child_process");
const readline = require("readline");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function ask(question) {
  return new Promise((resolve) => rl.question(question, resolve));
}

async function run() {
  try {
    // Get current branch
    const currentBranch = execSync(
      "git rev-parse --abbrev-ref HEAD"
    ).toString().trim();

    console.log(`\nCurrent branch: ${currentBranch}`);

    if (!currentBranch.startsWith("feature/")) {
      console.log("❌ You must be on a feature branch.");
      process.exit(1);
    }

    const targetBranch = await ask(
      "Raise PR against which branch? (develop/main): "
    );

    if (targetBranch !== "develop" && targetBranch !== "main") {
      console.log("❌ Invalid target branch.");
      process.exit(1);
    }

    const commitMessage = await ask("Enter commit message: ");

    console.log("\nStaging files...");
    execSync("git add .", { stdio: "inherit" });

    console.log("Committing...");
    execSync(`git commit -m "${commitMessage}"`, {
      stdio: "inherit",
    });

    console.log("Pushing...");
    execSync(`git push origin ${currentBranch}`, {
      stdio: "inherit",
    });

    console.log("Creating Pull Request...");
    execSync(
      `gh pr create --base ${targetBranch} --head ${currentBranch} --title "${commitMessage}" --body "Auto PR created via simple automation script."`,
      { stdio: "inherit" }
    );

    console.log("\n✅ Pull Request Created Successfully!");
    rl.close();
  } catch (error) {
    console.error("\n❌ Error:", error.message);
    rl.close();
  }
}

run();