// Creates a Manna login, or changes the name, role or password of an existing one. Leave the
// password blank for someone who will only sign in with Google.
// Run from the backend folder: npm run create-user
const path = require("path");
const readline = require("readline/promises");
const { Writable } = require("stream");
require("dotenv").config({ path: path.join(__dirname, "../.env"), quiet: true });
const { ROLES } = require("../utils/roles");
const {
  MIN_PASSWORD,
  checkEmail,
  findByEmail,
  grantAccess,
  toAccount,
} = require("../services/accounts");

const main = async () => {
  if (!process.stdin.isTTY) throw new Error("Run this in a terminal window.");

  let hidden = false;
  const output = new Writable({
    write(chunk, encoding, callback) {
      if (!hidden) process.stdout.write(chunk, encoding);
      callback();
    },
  });
  const prompt = readline.createInterface({ input: process.stdin, output, terminal: true });

  const askHidden = async (question) => {
    process.stdout.write(question);
    hidden = true;
    const answer = await prompt.question("");
    hidden = false;
    process.stdout.write("\n");
    return answer;
  };

  try {
    const email = checkEmail(await prompt.question("Email: "));
    const existing = await findByEmail(email);
    if (existing) {
      const answer = await prompt.question(
        "This account already exists. Update it and allow it into Manna? (y/N) ",
      );
      if (answer.trim().toLowerCase() !== "y") return console.log("Nothing changed.");
    }

    const current = existing && toAccount(existing);
    const name =
      (await prompt.question(`Name${current?.name ? ` [${current.name}]` : ""}: `)).trim() ||
      current?.name;

    console.log("Roles: admin (everything), editor (change records), viewer (look only)");
    const role = (await prompt.question("Role: ")).trim().toLowerCase();
    if (!ROLES.includes(role)) throw new Error("Type admin, editor or viewer.");

    console.log(
      existing
        ? "Leave the password blank to keep the current one."
        : "Leave the password blank for Google sign-in only.",
    );
    const password = await askHidden(
      `Password (at least ${MIN_PASSWORD} characters, hidden): `,
    );
    if (password && (await askHidden("Repeat password: ")) !== password) {
      throw new Error("The passwords do not match.");
    }

    await grantAccess({ email, name, role, password }, existing);
    console.log(existing ? "Account updated." : "Account created.", "You can sign in now.");
  } finally {
    prompt.close();
  }
};

main().catch((error) => {
  console.error(`Failed: ${error.message}`);
  process.exitCode = 1;
});
