module.exports = {
  config: {
    name: "antiout",
    version: "8.0",
    author: "Sourav Ahmed",
    countDown: 5,
    role: 0,
    shortDescription: "The Lord's group protection system",
    longDescription: "Territorial security protocol",
    category: "boxchat",
    guide: "{pn} [on | off]"
  },
  onStart: async function ({ message, event, threadsData, args }) {
    let antiout = await threadsData.get(event.threadID, "settings.antiout");
    if (antiout === undefined) {
      await threadsData.set(event.threadID, true, "settings.antiout");
      antiout = true;
    }
    if (!["on", "off"].includes(args[0])) {
      return message.reply(
        "⛧ THE LORD'S DOMAIN\n\nCOMMAND: INVALID\nUSAGE: antiout on / off"
      );
    }
    await threadsData.set(event.threadID, args[0] === "on", "settings.antiout");
    return message.reply(
      args[0] === "on"
        ? `♛ THE LORD'S DOMAIN
TERRITORIAL DEFENSE: ACTIVE
EXIT MONITORING: ENABLED
RECOVERY PROTOCOL: ONLINE
This territory is now under the Lord's protection.
— THE LORD`
        : `♛ THE LORD'S DOMAIN
TERRITORIAL DEFENSE: DISABLED
EXIT MONITORING: OFFLINE
RECOVERY PROTOCOL: TERMINATED
The territory is no longer protected.
— THE LORD`
    );
  },
  onEvent: async function ({ api, event, threadsData }) {
    const antiout = await threadsData.get(event.threadID, "settings.antiout");
    if (!antiout) return;
    if (
      event.logMessageType === "log:unsubscribe" &&
      event.logMessageData &&
      event.logMessageData.leftParticipantFbId
    ) {
      const userId = event.logMessageData.leftParticipantFbId;
      if (userId == api.getCurrentUserID()) return;
      let leaveData = await threadsData.get(event.threadID, "data.leaveCount") || {};
      leaveData[userId] = (leaveData[userId] || 0) + 1;
      await threadsData.set(event.threadID, leaveData, "data.leaveCount");
      if (leaveData[userId] > 5) {
        return api.sendMessage(
          `♛ PERMANENTLY EXILED
SUBJECT: ${userId}
EXIT RECORD: ${leaveData[userId]}
STATUS: REJECTED
You have exhausted the Lord's tolerance.
Your return privileges have been revoked.
Some doors are not meant to be opened twice.
— THE LORD'S AUTHORITY`,
          event.threadID
        );
      }
      try {
        await api.addUserToGroup(userId, event.threadID);
        const userInfo = await api.getUserInfo(userId);
        const userName = userInfo[userId].name;
        if (leaveData[userId] >= 3) {
          try {
            await api.changeNickname("THE RUNAWAY", event.threadID, userId);
          } catch (e) {}
        }
        if (leaveData[userId] == 4) {
          api.sendMessage(
            {
              body: `♛ THE LORD HAS NOTICED
SUBJECT: ${userName}
EXIT RECORD: IV
STATUS: UNDER SURVEILLANCE
Four departures.
Four failed attempts to escape the domain.
Your loyalty is questionable.
The Lord's memory is not.
— THE ROYAL GUARD`,
              mentions: [{
                tag: userName,
                id: userId
              }]
            },
            event.threadID
          );
        } else if (leaveData[userId] == 3) {
          api.sendMessage(
            {
              body: `♛ A FAMILIAR FACE RETURNS
SUBJECT: ${userName}
EXIT RECORD: III
CLASSIFICATION: RUNAWAY
Your name has been added to the watchlist.
The Lord permits your return.
Do not mistake permission for trust.
— THE ROYAL GUARD`,
              mentions: [{
                tag: userName,
                id: userId
              }]
            },
            event.threadID
          );
        } else if (leaveData[userId] == 5) {
          api.sendMessage(
            {
              body: `♛ THE FINAL DECREE
SUBJECT: ${userName}
EXIT RECORD: V
STATUS: FINAL WARNING
Five departures.
The Lord's patience has reached its limit.
One more attempt.
And your place in this domain shall be erased.
NO MORE WARNINGS.
— THE LORD`,
              mentions: [{
                tag: userName,
                id: userId
              }]
            },
            event.threadID
          );
        } else {
          api.sendMessage(
            {
              body: `♛ TERRITORIAL BREACH
A subject has attempted to abandon the domain.
SUBJECT: ${userName}
EXIT RECORD: ${leaveData[userId]}/5
STATUS: RECAPTURED
ACCESS: RESTORED
SURVEILLANCE: ACTIVE
The gates remain under the Lord's command.
You were allowed to return.
Remember who rules this domain.
— THE ROYAL GUARD`,
              mentions: [{
                tag: userName,
                id: userId
              }]
            },
            event.threadID
          );
        }
      } catch (err) {
        api.sendMessage(
          `♛ SUBJECT LOST
IDENTITY: ${userId}
RECOVERY: FAILED
STATUS: UNREACHABLE
The subject has escaped the domain.
The Lord has been notified.
— THE ROYAL GUARD`,
          event.threadID
        );
      }
    }
  }
};
