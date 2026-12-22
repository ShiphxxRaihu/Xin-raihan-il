module.exports = {
config: {
name: "salami",
version: "1.0.0",
role: 0,
author: "Sourav Ahmed",
description: "কেউ salami বললে ভয়েজ রিপ্লাই দিবে",
category: "funny",
guide: "{pn}",
countDown: 5
},

onStart: async function ({ message, event }) {
// সরাসরি কমান্ড দিলে যা হবে
const voiceUrl = "https://limewire.com/d/QK6BG#zZRLkl4R1v";
return message.reply({
body: "এই নিন আপনার ভয়েজ!",
attachment: await global.utils.getStreamFromURL(voiceUrl)
});
},

onChat: async function ({ message, event }) {
// চ্যাটে কেউ 'salami' শব্দটা লিখলে অটোমেটিক কাজ করবে
const { body } = event;
if (!body) return;

const triggerWord = "salami";
const voiceUrl = "https://limewire.com/d/QK6BG#zZRLkl4R1v";

if (body.toLowerCase().includes(triggerWord)) {
try {
return message.reply({
attachment: await global.utils.getStreamFromURL(voiceUrl)
});
} catch (err) {
console.error("Error sending voice in GoatBot:", err);
}
}
}
};
