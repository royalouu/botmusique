const { useQueue } = require("discord-player");
const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("pause")
        .setDescription("Pause ou relance la musique actuelle.")
        .setDMPermission(false)
        .setDefaultMemberPermissions(null),

    async run(interaction) {
        await interaction.deferReply(); // Message public par défaut

        const queue = useQueue(interaction.guild.id);

        // Vérifie s'il y a de la musique en cours
        if (!queue || !queue.isPlaying()) {
            const embed = new EmbedBuilder()
                .setColor("Red")
                .setTitle("❌ Aucun son en cours")
                .setDescription("Le bot ne joue actuellement pas de musique.");
            return await interaction.followUp({ embeds: [embed], ephemeral: true });
        }

        const voiceChannelMember = interaction.member.voice.channel;
        const voiceChannelBot = (await interaction.guild.members.fetchMe()).voice.channel;

        // Vérifie que l'utilisateur est connecté à un salon vocal
        if (!voiceChannelMember) {
            const embed = new EmbedBuilder()
                .setColor("Red")
                .setDescription("❌ Tu dois être connecté à un salon vocal pour utiliser cette commande !");
            return await interaction.followUp({ embeds: [embed], ephemeral: true });
        }

        // Vérifie qu'ils sont dans le même salon vocal
        if (voiceChannelBot && voiceChannelBot.id !== voiceChannelMember.id) {
            const embed = new EmbedBuilder()
                .setColor("Red")
                .setDescription("❌ Tu dois être dans le même salon vocal que le bot !");
            return await interaction.followUp({ embeds: [embed], ephemeral: true });
        }

        // Toggle pause/play
        let embed;
        if (queue.node.isPaused()) {
            queue.node.resume();
            embed = new EmbedBuilder()
                .setColor("Green")
                .setTitle("▶️ Reprise de la musique")
                .setDescription("La musique a été relancée.")
                .setFooter({ text: `Demandée par ${interaction.user.username}`, iconURL: interaction.user.displayAvatarURL() });
        } else {
            queue.node.pause();
            embed = new EmbedBuilder()
                .setColor("Yellow")
                .setTitle("⏸️ Pause")
                .setDescription("La musique est maintenant en pause.")
                .setFooter({ text: `Demandée par ${interaction.user.username}`, iconURL: interaction.user.displayAvatarURL() });
        }

        await interaction.followUp({ embeds: [embed] }); // PUBLIC
    }
};
