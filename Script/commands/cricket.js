const axios = require("axios");

module.exports = {
  config: {
    name: "cricket",
    aliases: ["cric", "match"],
    author: "SouRav ahmed",
    countDown: 15,
    role: 0,
    category: "fun",
  },

  onStart: async function ({ api, event, message }) {
    const { threadID, messageID } = event;
    const apiKey = "03851433-a16a-48cd-b0c3-e43f7c955578";

    // "Live cricket data fetch kora hocche..." message-ti pathano
    const infoMsg = await api.sendMessage("🏏 Live cricket data fetch kora hocche...", threadID);

    try {
      const url = `https://api.cricapi.com/v1/currentMatches?apikey=${apiKey}`;
      const response = await axios.get(url);
      const matches = response.data.data;

      if (!matches || matches.length === 0) {
        api.unsendMessage(infoMsg.messageID); // Purono msg delete
        return message.reply("❌ Ekhon kono live match cholche na.");
      }

      const match = matches[0];
      const score = match.score && match.score.length > 0 ? match.score[0] : null;

      // Current player details-er jonno data structure check
      const players = match.bbb || "Data ekhono update hoyni";

      const msg = `🏏 **Lɪᴠᴇ Cʀɪᴄᴋᴇᴛ Uᴘᴅᴀᴛᴇ**
      
🆚 Match: ${match.name}
📍 Status: ${match.status}
${score ? `📈 Score: ${score.r}/${score.w} (${score.o} overs)` : "Score update ekhono pawa jay ni."}
👤 Batsman/Bowler Info: ${players}

📡 Update by SouRav Ahmed`;

      // Main result pathano
      api.sendMessage(msg, threadID);
      
      // "Live cricket data fetch..." msg-ti delete kora
      api.unsendMessage(infoMsg.messageID);

    } catch (error) {
      api.unsendMessage(infoMsg.messageID);
      message.reply("❌ API request-e somossa hoiche.");
    }
  }
};
  
