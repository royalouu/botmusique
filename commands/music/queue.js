const { useQueue, QueueRepeatMode } = require("discord-player");
const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const Pagination = require("../../classes/Pagination");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("queue")
        .setDescription("Affiche la file d'attente de lecture.")
        .setDMPermission(false)
        .setDefaultMemberPermissions(null),

    async run(interaction) {
        const queue = useQueue(interaction.guild.id);

        if (!queue || !queue.isPlaying()) {
            return await interaction.reply({
                content: "🎵 Le bot ne joue actuellement pas de musique.",
                ephemeral: true
            });
        }

        const tracks = queue.tracks.data;

        if (!tracks.length) {
            return await interaction.reply({
                content: "🚫 Il n'y a pas de musiques dans la file d'attente.",
                ephemeral: true
            });
        }

        const embeds = tracks.map((track, i) => {
            return new EmbedBuilder()
                .setColor(interaction.client.color || 0x5865F2)
                .setTitle(`🎶 File d'attente - Musique n°${i + 1}`)
                .setThumbnail(track.thumbnail)
                .setDescription(
                    `**Titre :** \`${track.title}\`\n` +
                    `**Durée :** \`${track.duration}\`\n` +
                    `**Auteur :** \`${track.author}\`\n` +
                    `**Playlist :** \`${track.playlist ? "Oui" : "Non"}\`\n` +
                    `**Demandé par :** <@${track.requestedBy.id}>\n` +
                    `**Loop :** \`${queue.repeatMode === QueueRepeatMode.QUEUE ? "queue" : queue.repeatMode === QueueRepeatMode.TRACK ? "track" : "off"}\``
                )
                .setTimestamp()
                .setFooter({
                    text: interaction.client.user.username,
                    iconURL: interaction.client.user.displayAvatarURL()
                });
        });

        const pagination = new Pagination(embeds);
        await pagination.reply(interaction);
    }
};
