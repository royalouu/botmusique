const { useQueue } = require("discord-player");
const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("back")
        .setDescription("Rejoue la musique précédente.")
        .setDMPermission(false)
        .setDefaultMemberPermissions(null),

    async run(interaction) {
        await interaction.deferReply();

        const queue = useQueue(interaction.guild.id);

        if (!queue || !queue.isPlaying()) {
            const embed = new EmbedBuilder()
                .setColor("Red")
                .setTitle("❌ Aucun son en cours")
                .setDescription("Le bot ne joue actuellement pas de musique.");
            return await interaction.followUp({ embeds: [embed], ephemeral: true });
        }

        if (!queue.history.previousTrack) {
            const embed = new EmbedBuilder()
                .setColor("Red")
                .setTitle("⏮️ Aucune piste précédente")
                .setDescription("Il n'y a pas de musique précédente à rejouer.");
            return await interaction.followUp({ embeds: [embed], ephemeral: true });
        }

        const voiceChannelMember = interaction.member.voice.channel;
        const voiceChannelBot = (await interaction.guild.members.fetchMe()).voice.channel;

        if (!voiceChannelMember) {
            const embed = new EmbedBuilder()
                .setColor("Red")
                .setDescription("❌ Tu dois être connecté à un salon vocal !");
            return await interaction.followUp({ embeds: [embed], ephemeral: true });
        }

        if (voiceChannelBot && voiceChannelBot.id !== voiceChannelMember.id) {
            const embed = new EmbedBuilder()
                .setColor("Red")
                .setDescription("❌ Tu dois être dans le même salon vocal que le bot !");
            return await interaction.followUp({ embeds: [embed], ephemeral: true });
        }

        await queue.history.back();

        const embed = new EmbedBuilder()
            .setColor("Blue")
            .setTitle("⏮️ Retour en arrière")
            .setDescription(`Lecture de la piste précédente : **${queue.currentTrack.title}**`)
            .setFooter({
                text: `Demandée par ${interaction.user.username}`,
                iconURL: interaction.user.displayAvatarURL()
            });

        await interaction.followUp({ embeds: [embed] });
    }
};
