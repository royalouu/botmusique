const { useQueue } = require("discord-player");
const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("skip")
        .setDescription("Skip permet de jouer la musique suivante !")
        .setDMPermission(false)
        .setDefaultMemberPermissions(null),

    async run(interaction) {
        const queue = useQueue(interaction.guild.id);

        if (!queue || !queue.isPlaying()) {
            return await interaction.reply("Le bot ne joue actuellement pas de musique.");
        }

        if (queue.tracks.size === 0) {
            return await interaction.reply("Il n'y a pas de musique suivante à jouer.");
        }

        const voiceChannelMember = interaction.member.voice.channel;
        const voiceChannelBot = (await interaction.guild.members.fetchMe()).voice.channel;

        if (!voiceChannelMember) {
            return await interaction.reply("Tu dois être dans un salon vocal pour utiliser cette commande !");
        }

        if (voiceChannelBot && voiceChannelBot.id !== voiceChannelMember.id) {
            return await interaction.reply("Tu dois être dans le même salon vocal que le bot.");
        }

        const skippedTitle = queue.currentTrack.title;

        // Skip la musique
        queue.node.skip();

        // Embed de confirmation
        const embedSkip = new EmbedBuilder()
            .setColor("Blue")
            .setTitle("⏭️ Musique passée")
            .setDescription(`\`${skippedTitle}\` a été passée.`)
            .setFooter({
                text: `Demandée par ${interaction.user.username}`,
                iconURL: interaction.user.displayAvatarURL()
            });

        await interaction.reply({ embeds: [embedSkip] });

        // Attendre un peu avant d'afficher la musique suivante
        setTimeout(() => {
            const nextTrack = queue.currentTrack;

            const embedNext = new EmbedBuilder()
                .setColor("Green")
                .setTitle("🎶 Prochaine musique");

            if (nextTrack) {
                embedNext.setDescription(`[${nextTrack.title}](${nextTrack.url}) — ${nextTrack.duration}`);
            } else {
                embedNext.setDescription("*Aucune musique suivante.*");
            }

            interaction.followUp({ embeds: [embedNext] }).catch(console.error);
        }, 500); // petite pause pour être sûr que la musique est chargée
    }
};
