const { useQueue } = require("discord-player");
const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("shuffle")
        .setDescription("Mélange la file d'attente de manière aléatoire.")
        .setDMPermission(false)
        .setDefaultMemberPermissions(null),

    async run(interaction) {
        await interaction.deferReply();

        const queue = useQueue(interaction.guild.id);

        if (!queue || !queue.isPlaying()) {
            const embed = new EmbedBuilder()
                .setColor("Red")
                .setTitle("❌ Aucune musique en lecture")
                .setDescription("Le bot ne joue actuellement pas de musique.");
            return await interaction.followUp({ embeds: [embed], ephemeral: true });
        }

        if (queue.tracks.size < 2) {
            const embed = new EmbedBuilder()
                .setColor("Orange")
                .setTitle("ℹ️ Trop peu de musiques")
                .setDescription("Il faut au moins **2 musiques** pour activer le mode aléatoire.");
            return await interaction.followUp({ embeds: [embed], ephemeral: true });
        }

        const voiceChannelMember = interaction.member.voice.channel;
        const voiceChannelBot = (await interaction.guild.members.fetchMe()).voice.channel;

        if (!voiceChannelMember) {
            const embed = new EmbedBuilder()
                .setColor("Red")
                .setDescription("❌ Tu dois être connecté à un salon vocal.");
            return await interaction.followUp({ embeds: [embed], ephemeral: true });
        }

        if (voiceChannelBot && voiceChannelBot.id !== voiceChannelMember.id) {
            const embed = new EmbedBuilder()
                .setColor("Red")
                .setDescription("❌ Tu dois être dans le **même salon vocal** que le bot.");
            return await interaction.followUp({ embeds: [embed], ephemeral: true });
        }

        queue.tracks.shuffle();

        const nextTracks = queue.tracks.toArray().slice(0, 3);
        const trackList = nextTracks.map((track, i) => `**${i + 1}.** [${track.title}](${track.url})`).join("\n");

        const embed = new EmbedBuilder()
            .setColor("Green")
            .setTitle("🔀 File d'attente mélangée")
            .setDescription("La file d'attente a été mélangée avec succès !\n\n**Prochains titres :**\n" + trackList)
            .setFooter({
                text: `Demandée par ${interaction.user.username}`,
                iconURL: interaction.user.displayAvatarURL()
            });

        await interaction.followUp({ embeds: [embed] });
    }
};
