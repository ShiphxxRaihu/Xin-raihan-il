const DIG = require("discord-image-generation");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "slap2",
    version: "1.2",
    author: "siyuuu",
    countDown: 5,
    role: 0,
    shortDescription: "Buttslap image",
    longDescription: "Buttslap image (tag/reply supported)",
    category: "fun",
    guide: {
      en: "{pn} @tag or reply"
    }
  },

  langs: {
    en: {
      noTarget: "Tag বা reply দে কাকে মারবি 😑"
    }
  },

  onStart: async function ({ event, message, usersData, args, getLang }) {
    try {
      const uid1 = event.senderID;
      let uid2;

      // 👉 mention check
      const mentions = Object.keys(event.mentions);
      if (mentions.length > 0) {
        uid2 = mentions[0];
      }

      // 👉 reply check
      else if (event.messageReply) {
        uid2 = event.messageReply.senderID;
      }

      // 👉 no target
      if (!uid2) {
        return message.reply(getLang("noTarget"));
      }

      // avatar
      const avatarURL1 = await usersData.getAvatarUrl(uid1);
      const avatarURL2 = await usersData.getAvatarUrl(uid2);

      // image generate
      const img = await new DIG.Spank().getImage(avatarURL1, avatarURL2);

      // tmp folder ensure
      const dirPath = path.join(__dirname, "tmp");
      if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
      }

      const filePath = path.join(dirPath, `${uid1}_${uid2}_spank.png`);
      fs.writeFileSync(filePath, img);

      // clean text
      let content = args.join(" ");
      if (mentions.length > 0) {
        content = content.replace(mentions[0], "").trim();
      }

      return message.reply(
        {
          body: content || "পাছায় থাপরা😆",
          attachment: fs.createReadStream(filePath)
        },
        () => fs.unlinkSync(filePath)
      );

    } catch (err) {
      console.error(err);
      return message.reply("❌ Error hoise, pore try kor");
    }
  }
};
