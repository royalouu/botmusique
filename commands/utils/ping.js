// Exportation d'un module pour définir une commande
const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, Component } = require("discord.js");

module.exports =  {

   data: new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Ping sert à obtenir la latence du bot !")
    .setDMPermission(true)
    .setDefaultMemberPermissions(null),

    async run(interaction) {

        const button = new ActionRowBuilder().addComponents(new ButtonBuilder()
        .setCustomId("ping")
        .setEmoji("😁")
        .setLabel("Refresh")
        .setStyle(ButtonStyle.Secondary));

        await interaction.reply({content :`Ping : \`${interaction.client.ws.ping}ms\`.`, components: [button]});
    }
};