const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");

// Boutons avec emojis
const buttonStart = new ButtonBuilder()
    .setCustomId("start")
    .setEmoji("⏮️")
    .setStyle(ButtonStyle.Secondary);

const buttonLeft = new ButtonBuilder()
    .setCustomId("left")
    .setEmoji("⬅️")
    .setStyle(ButtonStyle.Secondary);

const buttonRight = new ButtonBuilder()
    .setCustomId("right")
    .setEmoji("➡️")
    .setStyle(ButtonStyle.Secondary);

const buttonEnd = new ButtonBuilder()
    .setCustomId("end")
    .setEmoji("⏭️")
    .setStyle(ButtonStyle.Secondary);

// Fonction utilitaire pour créer une ligne de boutons avec désactivation conditionnelle
function createActionRow(index, total) {
    return new ActionRowBuilder().setComponents(
        buttonStart.setDisabled(index === 0),
        buttonLeft.setDisabled(index === 0),
        buttonRight.setDisabled(index === total - 1),
        buttonEnd.setDisabled(index === total - 1)
    );
}

module.exports = class Pagination {
    constructor(embeds, embedEditOptions) {
        this.embeds = embeds;
        this.embedEditOptions = embedEditOptions ?? (e => e);
    }

    async reply(interaction) {
        let index = 0;
        const total = this.embeds.length;

        await interaction.reply({
            embeds: [this.embedEditOptions(this.embeds[index], index)],
            components: [createActionRow(index, total)]
        });

        const filter = i => i.user.id === interaction.user.id;
        const collector = (await interaction.fetchReply()).createMessageComponentCollector({ filter, time: 300000 });

        collector.on("collect", async button => {
            await button.deferUpdate();

            switch (button.customId) {
                case "start":
                    index = 0;
                    break;
                case "left":
                    if (index > 0) index--;
                    break;
                case "right":
                    if (index < total - 1) index++;
                    break;
                case "end":
                    index = total - 1;
                    break;
            }

            await interaction.editReply({
                embeds: [this.embedEditOptions(this.embeds[index], index)],
                components: [createActionRow(index, total)]
            });
        });

        collector.on("end", async () => {
            await interaction.editReply({
                components: []
            });
        });
    }
};
