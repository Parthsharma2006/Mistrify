async function main() {
  console.log(
    "MISTRIFY production mode: dummy seed data has been removed. Register Customer and Master accounts directly in the app."
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
