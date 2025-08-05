const { Events, ActivityType } = require("discord.js");

module.exports = {
    name: Events.ClientReady,
    async run(client) {

        await client.application.commands.set(
            client.commands.map(command => command.data)
        );

        console.log("[Interactions] => loaded");
        
        client.user.setActivity("la zikkkkk en balleeee !!", { type: ActivityType.Listening });

        console.log(`[Bot] => ${client.user.username} est en ligne !`);
    }
};
