module.exports = {
  config: { name: "sendtest", version: "1.0", role: 2, category: "system" },
  onStart: async function ({ api, event }) {
    const t = setTimeout(() => console.log("SENDTEST: 30s e response nai"), 30000);
    api.sendMessage("test", event.threadID, (err, info) => {
      clearTimeout(t);
      console.log("SENDTEST:", err || info);
    });
  }
};
