
const fs = require("fs");
const path = require("path");
const os = require("os");
const crypto = require("crypto");
const net = require("net");

const ytdlp = require("youtube-dl-exec");
const ffmpeg = require("ffmpeg-static");

const userJobs = new Map();

const MAX_PER_USER = 3;
const MAX_GLOBAL = 5;
const TIMEOUT = 300000;
const MAX_DESCRIPTION = 650;

let globalJobs = 0;

const PLATFORMS = [
  [/facebook\.com$|fb\.watch$/, "FACEBOOK"],
  [/tiktok\.com$/, "TIKTOK"],
  [/instagram\.com$/, "INSTAGRAM"],
  [/youtube\.com$|youtu\.be$/, "YOUTUBE"],
  [/twitter\.com$|x\.com$/, "X"],
  [/pinterest\.com$|pin\.it$/, "PINTEREST"],
  [/threads\.net$/, "THREADS"],
  [/likee\.video$/, "LIKEE"],
  [/reddit\.com$/, "REDDIT"]
];

function formatDuration(seconds) {
  if (!Number.isFinite(Number(seconds))) return "Unknown";

  seconds = Math.floor(Number(seconds));

  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;

  return h
    ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
    : `${m}:${String(s).padStart(2, "0")}`;
}

function formatNumber(value) {
  if (value === undefined || value === null) return "N/A";

  const number = Number(value);

  return Number.isFinite(number)
    ? number.toLocaleString("en-US")
    : "N/A";
}

function formatDate(value) {
  if (!value) return "N/A";

  const date = String(value);

  if (/^\d{8}$/.test(date)) {
    return `${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6, 8)}`;
  }

  return date;
}

function cleanText(value, max = 200) {
  if (!value) return "N/A";

  return String(value)
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max) || "N/A";
}

function isPublicURL(parsed) {
  const host = parsed.hostname.toLowerCase();

  if (!["http:", "https:"].includes(parsed.protocol)) {
    return false;
  }

  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal")
  ) return false;

  if (host.includes("%")) return false;

  if (net.isIP(host)) {
    if (
      host === "127.0.0.1" ||
      host === "::1" ||
      host === "0.0.0.0"
    ) return false;

    if (
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^169\.254\./.test(host) ||
      /^172\.(1[6-9]|2[0-9]|3[01])\./.test(host) ||
      /^fc|^fd|^fe80/i.test(host)
    ) return false;
  }

  return true;
}

function getPlatform(host) {
  return (
    PLATFORMS.find(([regex]) => regex.test(host)) || [null, "WEB"]
  )[1];
}

function getMetadataText(meta, platform, url, size) {
  const title = cleanText(meta.title, 180);

  const description = cleanText(
    meta.description || meta.alt_title,
    MAX_DESCRIPTION
  );

  const uploader = cleanText(
    meta.uploader || meta.channel || meta.creator,
    100
  );

  const username = cleanText(
    meta.uploader_id ||
    meta.channel_id ||
    meta.channel ||
    meta.creator,
    100
  );

  const duration = formatDuration(meta.duration);

  const views = formatNumber(meta.view_count);
  const likes = formatNumber(meta.like_count);
  const comments = formatNumber(meta.comment_count);

  const uploadDate = formatDate(
    meta.upload_date || meta.release_date
  );

  const resolution = meta.resolution ||
    (
      meta.width && meta.height
        ? `${meta.width}x${meta.height}`
        : "N/A"
    );

  const fps = meta.fps
    ? `${meta.fps} FPS`
    : "N/A";

  const lines = [
    "━━━━━━━━━━━",
    "🖤 𝐓𝐇𝐄 𝐀𝐑𝐂𝐇𝐈𝐕𝐄",
    "━━━━━━━━━━━",
    "",
    "👑 𝐌𝐄𝐃𝐈𝐀 𝐒𝐄𝐂𝐔𝐑𝐄𝐃",
    "",
    `🎬 𝐓𝐢𝐭𝐥𝐞: ${title}`,
    "",
    "📝 𝐃𝐞𝐬𝐜𝐫𝐢𝐩𝐭𝐢𝐨𝐧:",
    description,
    "",
    "━━━━━━━━━━━",
    "📊 𝐌𝐄𝐃𝐈𝐀 𝐈𝐍𝐅𝐎",
    "━━━━━━━━━━━",
    `⏱️ Duration: ${duration}`,
    `📺 Resolution: ${resolution}`,
    `🎞️ Frame Rate: ${fps}`,
    `📦 File Size: ${size}`,
    "",
    "━━━━━━━━━━━",
    "👤 𝐂𝐑𝐄𝐀𝐓𝐎𝐑 𝐈𝐍𝐅𝐎",
    "━━━━━━━━━━━",
    `👑 Creator: ${uploader}`,
    `🆔 Username/ID: ${username}`,
    `📅 Upload Date: ${uploadDate}`,
    "",
    "━━━━━━━━━━━",
    "📈 𝐄𝐍𝐆𝐀𝐆𝐄𝐌𝐄𝐍𝐓",
    "━━━━━━━━━━━",
    `👁️ Views: ${views}`,
    `❤️ Likes: ${likes}`,
    `💬 Comments: ${comments}`,
    "",
    "━━━━━━━━━━━",
    "🌐 𝐒𝐎𝐔𝐑𝐂𝐄 𝐈𝐍𝐅𝐎",
    "━━━━━━━━━━━",
    `🔗 Platform: ${platform}`,
    `🔗 Original URL: ${cleanText(meta.webpage_url || url, 300)}`,
    "",
    "⚡ Status: Successfully Retrieved",
    "🖤 Archived by: 𝐒𝐎𝐔𝐑𝐀𝐕 𝐀𝐇𝐌𝐄𝐃",
    "━━━━━━━━━━━"
  ];

  return lines.join("\n").slice(0, 3900);
}

async function getMetadata(url) {
  try {
    const result = await ytdlp(
      url,
      {
        dumpSingleJson: true,
        skipDownload: true,
        noPlaylist: true,
        noWarnings: true,
        noProgress: true,
        socketTimeout: 30
      },
      {
        timeout: TIMEOUT
      }
    );

    if (typeof result === "object" && result !== null) {
      return result;
    }

    return JSON.parse(String(result));
  } catch (error) {
    console.error("[METADATA]", error.message);
    return {};
  }
}

module.exports = {
  config: {
    name: "autodown",
    version: "2.0.0",
    author: "Sourav Ahmed",
    countDown: 3,
    role: 0,
    description: "Universal media archive with metadata extraction",
    category: "media",
    guide: "Send a supported public media link."
  },

  onStart: async function ({ message }) {
    return message.reply(
      "🖤 𝐓𝐇𝐄 𝐀𝐑𝐂𝐇𝐈𝐕𝐄\n\n" +
      "👑 Status: Operational\n" +
      "⚡ Retrieval: Enabled\n" +
      "🎬 Metadata Extraction: Enabled\n" +
      "📦 Media Archiving: Ready\n\n" +
      "━━━━━━━━━━━\n" +
      "🔗 Send a supported public media link."
    );
  },

  onChat: async function ({ event, api }) {
    const text = event.body || "";

    const sharedMedia = (event.attachments || []).find(
      a => a.type === "share" && (a.url || a.facebookUrl)
    );

    const match = text.match(/https?:\/\/[^\s<>"']+/i);

    const url = sharedMedia
      ? (sharedMedia.url || sharedMedia.facebookUrl)
      : match?.[0]?.replace(/[),.!?]+$/, "");

    if (!url) return;

    let parsed;

    try {
      parsed = new URL(url);

      if (!isPublicURL(parsed)) return;

    } catch {
      return;
    }

    const host = parsed.hostname.toLowerCase();
    const platform = getPlatform(host);

    const threadID = event.threadID;
    const senderID = String(event.senderID);
    const messageID = event.messageID;

    let jobs = userJobs.get(senderID);

    if (!jobs) {
      jobs = new Set();
      userJobs.set(senderID, jobs);
    }

    if (jobs.size >= MAX_PER_USER) {
      return api.sendMessage(
        "👑 𝐌𝐘 𝐋𝐎𝐑𝐃\n\n" +
        "⚠️ Three retrievals are already in progress.\n" +
        "⏳ Wait for an archive slot to become available.",
        threadID
      );
    }

    if (globalJobs >= MAX_GLOBAL) {
      return api.sendMessage(
        "🖤 𝐓𝐇𝐄 𝐀𝐑𝐂𝐇𝐈𝐕𝐄\n\n" +
        "⚠️ All retrieval channels are occupied.\n" +
        "⏳ Please wait.",
        threadID
      );
    }

    const jobID = crypto.randomBytes(8).toString("hex");

    const jobDir = path.join(
      os.tmpdir(),
      "media-archive",
      jobID
    );

    jobs.add(jobID);
    globalJobs++;

    let statusMessageID = null;

    function setReaction(emoji) {
      try {
        if (typeof api.setMessageReaction === "function") {
          api.setMessageReaction(
            emoji,
            messageID,
            () => {}
          );
        }
      } catch (error) {
        console.error("[REACTION]", error.message);
      }
    }

    async function removeStatusMessage() {
      if (!statusMessageID) return;

      try {
        await api.unsendMessage(statusMessageID);
      } catch (error) {
        console.error("[STATUS CLEANUP]", error.message);
      }
    }

    try {
      fs.mkdirSync(jobDir, {
        recursive: true
      });

      // Processing reaction
      setReaction("⏳");

      const status = await api.sendMessage(
        "🖤 𝐓𝐇𝐄 𝐀𝐑𝐂𝐇𝐈𝐕𝐄\n\n" +
        "🔍 Source identified: " + platform + "\n" +
        "📡 Analyzing media metadata...\n" +
        "⏳ Preparing retrieval channel...",
        threadID
      );

      statusMessageID = status?.messageID;

      // Get video information first
      const metadata = await getMetadata(url);

      // Download configuration
      const options = {
        output: path.join(jobDir, "%(id)s.%(ext)s"),
        format: "best[ext=mp4]/best",
        noPlaylist: true,
        mergeOutputFormat: "mp4",
        socketTimeout: 30,
        retries: 3,
        fragmentRetries: 3,
        noWarnings: true,
        noProgress: true
      };

      if (ffmpeg && fs.existsSync(ffmpeg)) {
        options.ffmpegLocation = ffmpeg;
      }

      // Retrieve media
      await ytdlp(
        url,
        options,
        {
          timeout: TIMEOUT
        }
      );

      // Find downloaded file
      const files = fs.readdirSync(jobDir)
        .map(name => path.join(jobDir, name))
        .filter(file =>
          fs.statSync(file).isFile() &&
          !/\.(part|ytdl|json)$/i.test(file)
        );

      if (!files.length) {
        throw new Error("Media file not found.");
      }

      const file = files.sort(
        (a, b) =>
          fs.statSync(b).size - fs.statSync(a).size
      )[0];

      const stats = fs.statSync(file);

      if (!stats.size) {
        throw new Error("Empty media file.");
      }

      const fileSize =
        (stats.size / 1048576).toFixed(2) + " MB";

      // Build complete metadata caption
      const caption = getMetadataText(
        metadata,
        platform,
        url,
        fileSize
      );

      // Send archived media with information
      await api.sendMessage(
        {
          body: caption,
          attachment: fs.createReadStream(file)
        },
        threadID
      );

      // Remove processing message
      await removeStatusMessage();

      // Success reaction
      setReaction("✅");

    } catch (error) {
      console.error("[MEDIA ARCHIVE]", error);

      await removeStatusMessage();

      setReaction("❌");

      try {
        await api.sendMessage(
          "⚠️ 𝐑𝐄𝐓𝐑𝐈𝐄𝐕𝐀𝐋 𝐅𝐀𝐈𝐋𝐄𝐃\n\n" +
          "🌐 Source: " + platform + "\n" +
          "📡 Status: Unable to retrieve media.\n" +
          "🖤 The archive could not secure this file.",
          threadID
        );
      } catch (sendError) {
        console.error("[SEND ERROR]", sendError);
      }

    } finally {
      jobs.delete(jobID);
      globalJobs = Math.max(0, globalJobs - 1);

      if (jobs.size === 0) {
        userJobs.delete(senderID);
      }

      try {
        fs.rmSync(jobDir, {
          recursive: true,
          force: true
        });
      } catch (error) {
        console.error("[CLEANUP]", error);
      }
    }
  }
};
