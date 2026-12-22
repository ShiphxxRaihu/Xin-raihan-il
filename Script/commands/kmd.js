const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "kmd",
    aliases: ["store", "vault"],
    version: "10.0.0",
    author: "Milon",
    countDown: 2,
    role: 2,
    shortDescription: "List and then Export commands",
    category: "owner",
    guide: {
      en: "{pn} upload [name] | {pn} get [name/id] | {pn} list"
    }
  },

  onStart: async function ({ api, event, args, message }) {
    const { threadID, messageID } = event;

    // Database path
    const dbPath = path.join(process.cwd(), "cmd_vercel_db.json");
    if (!fs.existsSync(dbPath)) fs.writeJsonSync(dbPath, []);

    const storage = fs.readJsonSync(dbPath);
    const action = args[0]?.toLowerCase();

    // --- UPLOAD: cmd upload [name] ---
    if (action === "upload" || action === "store") {
      const cmdName = args[1];
      if (!cmdName) return message.reply("⚠️ | কমান্ডের নাম লিখুন। যেমন: cmd upload rajakar");

      const filePath = path.join(process.cwd(), "scripts", "cmds", `${cmdName}.js`);
      
      if (!fs.existsSync(filePath)) {
        return message.reply(`❌ | "${cmdName}.js" ফাইলটি scripts/cmds ফোল্ডারে পাওয়া যায়নি।`);
      }

      try {
        const code = fs.readFileSync(filePath, "utf-8");
        const randomID = Math.floor(Math.random() * 900) + 100;
        
        const newData = {
          id: randomID,
          name: cmdName,
          author: "Milon",
          code: code,
          // লিঙ্ক আপডেট করা হয়েছে আপনার চাহিদা অনুযায়ী
          link: `http://cmdvercel.app/raw/${Math.random().toString(36).substring(7)}`
        };

        storage.push(newData);
        fs.writeJsonSync(dbPath, storage);

        // আপলোড রেসপন্স ডিজাইন
        return message.reply(`╭──『 🛡️ 𝗰𝗺𝗱𝗩𝗲𝗿𝗰𝗲𝗹 』──╮\n\n✅ 𝗦𝘁𝗮𝘁𝘂𝘀: Uploaded\n👑 𝗡𝗮𝗺𝗲: ${newData.name}\n🆔 𝗜𝗗: ${newData.id}\n🔗 𝗟𝗶𝗻𝗸: ${newData.link}\n\n╰──────────────╯`);
      } catch (err) {
        return message.reply(`❌ | এরর: ${err.message}`);
      }
    }

    // --- GET: কোড এক্সপোর্ট করা (আপনার দেওয়া ডিজাইন অনুযায়ী) ---
    if (action === "get" || action === "open") {
      const query = args[1];
      if (!query) return message.reply("⚠️ | আইডি বা নাম দিন। উদাহরণ: cmd get 273");

      const cmdData = storage.find(i => i.id == query || i.name == query);

      if (!cmdData) {
        if (storage.length === 0) return message.reply("📂 | স্টোর খালি।");
        
        let listMsg = "╭──『 🛡️ 𝗰𝗺𝗱𝗩𝗲𝗿𝗰𝗲𝗹 List 』──╮\n\n";
        storage.forEach((item) => {
          listMsg += `🆔 ${item.id} | 👑 ${item.name}\n`;
        });
        listMsg += "\n╰──────────────╯\n⚠️ আইডি ব্যবহার করুন। Example: cmd get [ID]";
        return message.reply(listMsg);
      }

      // আপনার দেওয়া সেই প্রিমিয়াম রেসপন্স ফরম্যাট
      return message.reply({
        body: `𝗘𝘅𝗽𝗼𝗿𝘁\n━━━━━━━━━━━━━\n📁 File: ${cmdData.name}.js\n🆔 ID: ${cmdData.id}\n━━━━━━━━━━━━━\n\n${cmdData.code}`
      });
    }

    // --- LIST: সব দেখা ---
    if (action === "list") {
      if (storage.length === 0) return message.reply("📂 | স্টোর খালি।");

      let listMsg = "╭──『 🛡️ 𝗰𝗺𝗱𝗩𝗲𝗿𝗰𝗲𝗹 List 』──╮\n\n";
      storage.forEach((item) => {
        listMsg += `🆔 ${item.id} | 👑 ${item.name}\n`;
      });
      listMsg += "\n╰──────────────╯\nব্যবহার: cmd get [ID]";
      return message.reply(listMsg);
    }

    return message.reply("📦 𝗰𝗺𝗱𝗩𝗲𝗿𝗰𝗲𝗹 Usage:\n1. cmd upload [নাম]\n2. cmd get [আইডি/নাম]\n3. cmd list");
  }
};
