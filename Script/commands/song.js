const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

// Tried in order; if one is down, the next one is used.
// saavn.dev is dead (ENOTFOUND), so it is not in this list.
const APIS = [
	"https://saavn.sumit.co/api/search/songs",
	"https://jio.shnwaz.dev/api/search/songs"
];

async function searchSongs(query) {
	let lastError;
	for (const api of APIS) {
		try {
			const res = await axios.get(api, {
				params: { query, limit: 10 },
				timeout: 15000
			});
			const results = res.data?.data?.results;
			if (Array.isArray(results) && results.length) return results;
			lastError = new Error(`empty result from ${api}`);
		}
		catch (e) {
			console.error(`SONG API FAILED (${api}):`, e.message);
			lastError = e;
		}
	}
	throw lastError || new Error("all APIs failed");
}

function decode(str = "") {
	return str
		.replace(/&quot;/g, '"')
		.replace(/&amp;/g, "&")
		.replace(/&#039;/g, "'")
		.replace(/&lt;/g, "<")
		.replace(/&gt;/g, ">");
}

// prefer 160kbps (good quality, small size), fallback to whatever exists
function pickUrl(downloadUrl = []) {
	if (!downloadUrl.length) return null;
	const q160 = downloadUrl.find(d => d.quality === "160kbps");
	const q96 = downloadUrl.find(d => d.quality === "96kbps");
	return (q160 || q96 || downloadUrl[downloadUrl.length - 1]).url;
}

module.exports = {
	config: {
		name: "song",
		aliases: ["song", "gaan"],
		version: "1.9.9",
		author: "Sourav ahmed",
		countDown: 10,
		role: 0,
		description: {
			en: "Search a song, pick from top 10 list and get the audio"
		},
		category: "media",
		guide: {
			en: "{pn} <song name>"
		}
	},

	langs: {
		en: {
			noQuery: "🥺💕 Pookie, tell me the song name pleaseee~\nExample: {pn} tum hi ho",
			noResult: "🥺 Aww Honey, I looked everywhere but couldn't find it... try another one for me? 💔",
			listHeader: "🎀 Okayyy honey, look what your wifey found for you!! 💕\n🎵 Reply with a number (1-10) and I'll get it for you~\n\n",
			invalidChoice: "🥺 Honeyyyy, that's not a number I can use... pick between 1 and 10 for me please 💗",
			downloading: "💫 Yes babe, on it!! 💕\n⏳ Wifey is getting your song ready... wait for me just a little, okay? 🎀",
			error: "😭 Noooo honey, something went wrong... don't be mad at me, try again? 💔",
			tooLarge: "🥺 Babe, this one is too big for me to carry (over 25MB)... pick another one, pleaseee 💕"
		}
	},

	onStart: async function ({ event, args, message, getLang, commandName }) {
		const query = args.join(" ").trim();
		if (!query)
			return message.reply(getLang("noQuery"));

		try {
			const results = (await searchSongs(query))
				.filter(s => pickUrl(s.downloadUrl))
				.slice(0, 10);

			if (!results.length)
				return message.reply(getLang("noResult"));

			// Only titles, numbered
			let text = getLang("listHeader");
			results.forEach((s, i) => {
				text += `${i + 1}. ${decode(s.name)}\n`;
			});

			message.reply(text, (err, info) => {
				if (err) return;
				global.GoatBot.onReply.set(info.messageID, {
					commandName,
					messageID: info.messageID,
					author: event.senderID,
					songs: results.map(s => ({
						title: decode(s.name),
						url: pickUrl(s.downloadUrl)
					}))
				});
			});
		}
		catch (e) {
			console.error("SONG SEARCH ERROR:", e.message);
			message.reply(getLang("error"));
		}
	},

	onReply: async function ({ event, Reply, message, getLang }) {
		if (event.senderID !== Reply.author) return;

		const choice = parseInt(event.body.trim());
		if (isNaN(choice) || choice < 1 || choice > Reply.songs.length)
			return message.reply(getLang("invalidChoice"));

		const song = Reply.songs[choice - 1];

		try { await message.unsend(Reply.messageID); } catch (e) {}
		const waitMsg = await message.reply(getLang("downloading"));

		const cacheDir = path.join(__dirname, "cache");
		await fs.ensureDir(cacheDir);
		const filePath = path.join(cacheDir, `${Date.now()}_${event.senderID}.mp3`);

		try {
			const audio = await axios.get(song.url, {
				responseType: "arraybuffer",
				timeout: 60000
			});
			await fs.writeFile(filePath, audio.data);

			const sizeMB = fs.statSync(filePath).size / (1024 * 1024);
			if (sizeMB > 25) {
				try { await message.unsend(waitMsg.messageID); } catch (e) {}
				return message.reply(getLang("tooLarge"));
			}

			await message.reply({
				body: `💖 Here you go, pookie!! Your wifey got it for you~\n🎶 ${song.title}\n\nEnjoy it, my love 👰🏻‍♀️🎀`,
				attachment: fs.createReadStream(filePath)
			});

			try { await message.unsend(waitMsg.messageID); } catch (e) {}
		}
		catch (e) {
			console.error("SONG DOWNLOAD ERROR:", e.message);
			try { await message.unsend(waitMsg.messageID); } catch (err) {}
			message.reply(getLang("error"));
		}
		finally {
			fs.remove(filePath).catch(() => {});
		}
	}
};
