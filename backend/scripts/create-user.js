// Creates a Manna login, or resets the password of an existing one. Leave the
// password blank for someone who will only sign in with Google.
// Run from the backend folder: npm run create-user
const path = require("path");
const readline = require("readline/promises");
const { Writable } = require("stream");
require("dotenv").config({ path: path.join(__dirname, "../.env"), quiet: true });
const supabase = require("../config/supabase");

const MIN_LENGTH = 10;

const findUser = async (email) => {
  for (let page = 1; ; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const user = data.users.find((item) => item.email === email);
    if (user || data.users.length < 200) return user;
  }
};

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
    const email = (await prompt.question("Email: ")).trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error("That is not a valid email.");

    const existing = await findUser(email);
    if (existing) {
      const answer = await prompt.question(
        "This account already exists. Update it and allow it into Manna? (y/N) ",
      );
      if (answer.trim().toLowerCase() !== "y") return console.log("Nothing changed.");
    }

    console.log(
      existing
        ? "Leave the password blank to keep the current one."
        : "Leave the password blank for Google sign-in only.",
    );
    const password = await askHidden(`Password (at least ${MIN_LENGTH} characters, hidden): `);
    if (password) {
      if (password.length < MIN_LENGTH) {
        throw new Error(`The password needs at least ${MIN_LENGTH} characters.`);
      }
      if ((await askHidden("Repeat password: ")) !== password) {
        throw new Error("The passwords do not match.");
      }
    } else if (existing && !existing.email_confirmed_at) {
      // A stranger may have signed up with this email and chosen its password.
      throw new Error("This email was never confirmed, so set a new password for it.");
    }

    const details = {
      ...(password && { password }),
      email_confirm: true,
      app_metadata: { ...existing?.app_metadata, manna_access: true },
    };
    const { error } = existing
      ? await supabase.auth.admin.updateUserById(existing.id, details)
      : await supabase.auth.admin.createUser({ email, ...details });
    if (error) throw error;

    console.log(existing ? "Account updated." : "Account created.", "You can sign in now.");
  } finally {
    prompt.close();
  }
};

main().catch((error) => {
  console.error(`Failed: ${error.message}`);
  process.exitCode = 1;
});
