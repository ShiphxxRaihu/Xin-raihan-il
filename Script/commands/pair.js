const axios = require("axios");
const { createCanvas, loadImage } = require("canvas");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "pair",
    aliases: ["pr"],
    author: "SouRav Ahmed",
    countDown: 10,
    role: 0,
    category: "love",
  },

  onStart: async function ({ api, event, usersData, message }) {
    const { threadID, messageID, senderID, mentions } = event;
    
    try {
      const senderData = await usersData.get(senderID);
      
      // 💰 Money Check (Updated to 200 coin)
      if (!senderData.money || senderData.money < 200) {
        return api.sendMessage(
          "Oy Goribs! Cmd use korar jonno 200tk lagbe ja tor kase nai 😾",
          threadID,
          messageID
        );
      }

      // 200 coin deduct kora holo
      await usersData.set(senderID, {
        money: senderData.money - 200
      });

      const threadInfo = await api.getThreadInfo(threadID);
      const allUsers = threadInfo.userInfo;
      const botID = api.getCurrentUserID();
      
      let id1 = senderID;
      let name1 = senderData.name;
      let id2;

      let gender1 = allUsers.find(u => u.id == id1)?.gender;
      
      if (Object.keys(mentions).length > 0) {
        id2 = Object.keys(mentions)[0];
        if (id2 == id1 || id2 == botID) return message.reply("Nijer sathe ba bot er sathe pair kora jay na!");
      } else {
        let candidates = allUsers.filter(u => u.id !== id1 && u.id !== botID);
        let matchCandidates = [];

        if (gender1 === "MALE") {
          matchCandidates = candidates.filter(u => u.gender === "FEMALE");
        } else if (gender1 === "FEMALE") {
          matchCandidates = candidates.filter(u => u.gender === "MALE");
        }
        
        if (matchCandidates.length === 0) matchCandidates = candidates;
        if (matchCandidates.length === 0) return message.reply("Group e kono suitable partner pawa jay ni.");
        
        id2 = matchCandidates[Math.floor(Math.random() * matchCandidates.length)].id;
      }

      let name2 = (await api.getUserInfo(id2))[id2].name;

      // 🎲 Randomly pick style
      const styleSelector = Math.floor(Math.random() * 3) + 1;
      
      const cacheDir = path.join(__dirname, "cache");
      if (!fs.existsSync(cacheDir)) fs.mkdirSync(cacheDir);
      
      let pathImg = path.join(cacheDir, `pair_main_${Date.now()}.png`);
      let pathAvt1 = path.join(cacheDir, `avt1_${Date.now()}.png`);
      let pathAvt2 = path.join(cacheDir, `avt2_${Date.now()}.png`);

      const getAvt = async (id, targetPath) => {
        const res = await axios.get(`https://graph.facebook.com/${id}/picture?width=720&height=720&access_token=6628568379%7Cc1e620fa708a1d5696fb991c1bde5662`, { responseType: "arraybuffer" });
        fs.writeFileSync(targetPath, Buffer.from(res.data, "utf-8"));
      };

      await getAvt(id1, pathAvt1);
      await getAvt(id2, pathAvt2);

      let imgAvt1 = await loadImage(pathAvt1);
      let imgAvt2 = await loadImage(pathAvt2);

      if (styleSelector === 1) {
        const bgUrl = "https://i.postimg.cc/pdv5dFVX/611905695-855684437229208-8377464727643815456-n.png";
        const bgRes = await axios.get(bgUrl, { responseType: "arraybuffer" });
        const canvas = createCanvas(800, 400);
        const ctx = canvas.getContext("2d");
        const background = await loadImage(Buffer.from(bgRes.data));
        ctx.drawImage(background, 0, 0, 800, 400);
        
        const drawCircle = (img, x, y, size) => {
          ctx.save();
          ctx.beginPath();
          ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(img, x, y, size, size);
          ctx.restore();
        };

        drawCircle(imgAvt1, 385, 40, 170);
        drawCircle(imgAvt2, 587, 190, 170);
        fs.writeFileSync(pathImg, canvas.toBuffer());
        
        const lovePercent = Math.floor(Math.random() * 31) + 70;
        const msg = `🥰𝗦𝘂𝗰𝗰𝗲𝘀𝘀𝗳𝘂𝗹 𝗽𝗮𝗶𝗿𝗶𝗻𝗴\n・${name1} 🎀\n・${name2} 🎀\n💌 𝗪𝗶𝘀𝗵 𝘆𝗼𝘂 𝘁𝘄𝗼 𝗵𝘂𝗻𝗱𝗿𝗲𝗱 𝘆𝗲𝗮𝗿𝘀 𝗼𝗳 𝗵𝗮𝗽𝗽𝗶𝗻𝗲𝘀𝘀 ❤️❤️\n\n𝗟𝗼𝘃𝗲 𝗣𝗲𝗿𝗰𝗲𝗻𝘁𝗮𝗴𝗲: ${lovePercent}% 💙`;
        await sendResult(api, event, msg, pathImg, [pathAvt1, pathAvt2]);

      } else if (styleSelector === 2) {
        const bgUrl = "https://i.postimg.cc/nrgPFtDG/Picsart-25-08-12-20-22-41-970.png";
        const bgRes = await axios.get(bgUrl, { responseType: "arraybuffer" });
        const background = await loadImage(Buffer.from(bgRes.data));
        const canvas = createCanvas(background.width, background.height);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(background, 0, 0, canvas.width, canvas.height);
        ctx.drawImage(imgAvt1, 120, 170, 300, 300);
        ctx.drawImage(imgAvt2, canvas.width - 420, 170, 300, 300);
        fs.writeFileSync(pathImg, canvas.toBuffer());

        const rates = ["-𝟭", "𝟵𝟵.𝟵𝟵", "𝟭𝟵", "∞", "𝟭𝟬𝟭", "𝟬.𝟬𝟭", "85", "90"];
        const matchRate = rates[Math.floor(Math.random() * rates.length)];
        const note = ["𝗬𝗼𝘂’𝗿𝗲 𝗺𝘆 𝘁𝗼𝗱𝗮𝘆 𝗮𝗻𝗱 𝗮𝗹𝗹 𝗼𝗳 𝗺𝘆 𝘁𝗼𝗺𝗼𝗿𝗿𝗼𝘄𝘀.", "𝗬𝗼𝘂 𝗺𝗮𝗸𝗲 𝗺𝘆 𝗵𝗲𝗮𝗿𝘁 𝗿𝗮𝗰𝗲."][Math.floor(Math.random()*2)];
        const msg = `🌸💞 *Cᴏɴɢʀᴀᴛs* 💞🌸\n@${name1} ＆ @${name2} ✨\n\n💖 *Mᴀᴛᴄʜ Rᴀᴛᴇ:* ${matchRate}% 💖\n\n🌷 𝓛𝓸𝓿𝓮𝓵𝔂 𝓝𝓸𝓽𝓮 🌷\n❝ ${note}❞\n\n💫 𝒀𝒐𝒖 𝒂𝒓𝒆 𝒎𝒚 𝒔𝒖𝒏𝒔𝒉𝒊𝒏𝒆! 💫`;
        await sendResult(api, event, msg, pathImg, [pathAvt1, pathAvt2], [name1, name2], [id1, id2]);

      } else {
        const bgUrl = "https://i.ibb.co/RBRLmRt/Pics-Art-05-14-10-47-00.jpg";
        const bgRes = await axios.get(bgUrl, { responseType: "arraybuffer" });
        const background = await loadImage(Buffer.from(bgRes.data));
        const canvas = createCanvas(background.width, background.height);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(background, 0, 0, canvas.width, canvas.height);
        ctx.drawImage(imgAvt1, 111, 175, 330, 330);
        ctx.drawImage(imgAvt2, 1018, 173, 330, 330);
        fs.writeFileSync(pathImg, canvas.toBuffer());

        const randomRate = Math.floor(Math.random() * 100) + 1;
        const msg = `『💗』Congratulations ${name1}『💗』\n『❤️』Looks like your destiny brought you together with ${name2}『❤️』\n『🔗』Your link percentage is ${randomRate}%『🔗』`;
        await sendResult(api, event, msg, pathImg, [pathAvt1, pathAvt2], [name1, name2], [id1, id2]);
      }

    } catch (error) {
      console.log(error);
      api.sendMessage("Error: " + error.message, event.threadID);
    }
  }
};

async function sendResult(api, event, body, imgPath, tempFiles, names = [], ids = []) {
  let mentions = [];
  for (let i = 0; i < names.length; i++) {
    mentions.push({ tag: names[i], id: ids[i] });
  }

  return api.sendMessage({
    body,
    mentions,
    attachment: fs.createReadStream(imgPath)
  }, event.threadID, () => {
    if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    tempFiles.forEach(file => {
      if (fs.existsSync(file)) fs.unlinkSync(file);
    });
  }, event.messageID);
}
