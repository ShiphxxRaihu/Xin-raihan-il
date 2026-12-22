module.exports = {
    config: {
        name: "fvck",
        version: "0.0.1",
        author: "Sourav Ahmed",
        countDown: 10,
        role: 2, // শুধুমাত্র বটের প্রধান অ্যাডমিনরা এই কমান্ড দিতে পারবে যেন কেউ অপব্যবহার না করতে পারে
        description: "গালিগালাজ করে গ্রুপের সবাইকে কিক মারার কমান্ড।",
        category: "admin",
        guide: {
            en: "{p}fvck"
        }
    },

    onStart: async function ({ api, event }) {
        const { threadID, messageID, senderID } = event;

        try {
            // ১. গ্রুপের তথ্য এবং বট নিজে অ্যাডমিন কিনা তা চেক করা
            const threadInfo = await api.getThreadInfo(threadID);
            const adminIDs = threadInfo.adminIDs.map(item => item.id);
            const botID = api.getCurrentUserID();

            if (!adminIDs.includes(botID)) {
                return api.sendMessage("Please chk bot is not admin on this group", threadID, messageID);
            }

            // ২. ২০-৩০টি ইংরেজি গালির লিস্ট (লাইন বাই লাইন পাঠানোর জন্য)
            const slangs = [
                "You absolute piece of garbage!",
                "Get the hell out of my sight!",
                "You are a waste of oxygen!",
                "Go step on a Lego, you loser!",
                "You put the 'idiot' in idiot!",
                "Your mind is as empty as a vacuum!",
                "Shut your useless mouth up!",
                "You are nothing but a disappointment!",
                "Go cry to your mommy!",
                "Get lost, you brainless creature!",
                "You sound like a broken record of stupidity!",
                "Your existence is an error code!",
                "You are as useful as a knitted swimsuit!",
                "Go sit in a corner and think about your failures!",
                "You couldn't pour water out of a boot with instructions on the heel!",
                "Please stop talking, you are lowering the IQ of the whole street!",
                "You are the reason why the gene pool needs a lifeguard!",
                "Mirrors can't talk, and lucky for you, they can't laugh either!",
                "You are a walking disaster!",
                "Your birth certificate is an apology letter from the hospital!",
                "Get out before I lose my remaining patience!",
                "You bring nothing to the table but nonsense!",
                "You're not worth the drama!",
                "Go chase a parked car!",
                "You have a face for radio and a voice for silent movies!"
            ];

            // ৩. লাইন বাই লাইন গালি পাঠানো (সামান্য ডিলে সহ যেন স্প্যাম ফিল্টারে না পড়ে)
            for (const line of slangs) {
                await api.sendMessage(line, threadID);
                await new Promise(resolve => setTimeout(resolve, 1000)); // ১ সেকেন্ড বিরতি
            }

            // ৪. গালি দেওয়া শেষ হলে মেম্বারদের লিস্ট বের করা এবং কিক দেওয়া
            const participantIDs = threadInfo.participantIDs;

            // কিক দেওয়ার সময় বটের অ্যাডমিন (যে কমান্ড দিয়েছে) এবং বট নিজেকে বাদ রাখবে
            const targets = participantIDs.filter(id => id !== botID && id !== senderID);

            if (targets.length === 0) {
                return api.sendMessage("No members found to kick!", threadID);
            }

            await api.sendMessage("Abuse session finished. Commencing mass kick now...", threadID);

            // ৫. লুপ চালিয়ে সবাইকে কಿಕ করা
            for (const userID of targets) {
                try {
                    await api.removeUserFromGroup(userID, threadID);
                    // ফেসবুকের অ্যান্টি-ব্যান সেফটির জন্য প্রতি কিকের মাঝে ১.৫ সেকেন্ড গ্যাপ
                    await new Promise(resolve => setTimeout(resolve, 1500)); 
                } catch (kickError) {
                    console.log(`Failed to kick user ${userID}:`, kickError);
                }
            }

            return api.sendMessage("Cleanup complete. Group wiped!", threadID);

        } catch (error) {
            console.error(error);
            return api.sendMessage("An error occurred while executing the command.", threadID, messageID);
        }
    }
};
