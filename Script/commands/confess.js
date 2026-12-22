const axios = require("axios");

module.exports = {
  config: {
    name: "confess",
    aliases: ["secret", "shon"],
    author: "SouRav ahmed",
    countDown: 5,
    role: 0,
    category: "fun",
    guide: {
      en: "{pn} [reply/mention/uid] [message]",
    }
  },

  onStart: async function ({ api, event, args, message }) {
    const { threadID, messageID, senderID, mentions, type, messageReply } = event;

    let targetID;
    let msgContent;

    // 1. Reply to message
    if (type === "message_reply") {
      targetID = messageReply.senderID;
      msgContent = args.join(" ");
    } 
    // 2. Mention user
    else if (Object.keys(mentions).length > 0) {
      targetID = Object.keys(mentions)[0];
      msgContent = args.join(" ").replace(/@[^ ]+/, "").trim();
    } 
    // 3. UID system
    else if (args.length >= 2 && !isNaN(args[0])) {
      targetID = args[0];
      msgContent = args.slice(1).join(" ");
    } else {
      return message.reply("⚠️ Usage: Karo message-e reply din, ba @mention korun, ba UID [space] msg likhun.");
    }

    if (!msgContent) {
      return message.reply("⚠️ Ki message pathate chan sheta toh likhen ni!");
    }

    try {
      const secretMsg = `🤫 **Yᴏᴜ ɢᴏᴛ ᴀ sᴇᴄʀᴇᴛ ᴍᴇssᴀɢᴇ!**\n\n💬 Message: ${msgContent}\n\n*Note: Ei message-ti gopone pathano hoyeche.*`;
      
      // Target person-ke message pathano
      await api.sendMessage(secretMsg, targetID);

      message.reply("✅ Apnar secret message successfully pathano hoyeche!");
      
      // Privacy-r jonno original message delete kora
      api.unsendMessage(messageID);

    } catch (error) {
      return message.reply("❌ Message pathano jay ni. Hoyto bot tar inbox-e block ba shey kakhono bot-er sathe kotha bole ni.");
    }
  }
};
    
