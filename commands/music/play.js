const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const { MessageFlags } = require("discord-api-types/v10");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("play")
        .setDescription("Joue une musique ou une playlist depuis un lien YouTube ou Spotify.")
        .setDMPermission(false)
        .addStringOption(opt =>
            opt.setName("musique")
                .setDescription("Lien YouTube, Spotify ou nom de la musique")
                .setRequired(true)
        ),

    async run(interaction) {
        await interaction.deferReply(); // message PUBLIC

        const query = interaction.options.getString("musique");
        const voiceChannelMember = interaction.member.voice.channel;
        const voiceChannelBot = (await interaction.guild.members.fetchMe()).voice.channel;

        // Vérifie que l'utilisateur est bien dans un salon vocal
        if (!voiceChannelMember) {
            const embed = new EmbedBuilder()
                .setColor("Red")
                .setDescription("❌ Tu dois être connecté à un salon vocal pour écouter de la musique !");
            return await interaction.followUp({ embeds: [embed], ephemeral: true });
        }

        // Vérifie que le bot est dans le même salon que l'utilisateur
        if (voiceChannelBot && voiceChannelBot.id !== voiceChannelMember.id) {
            const embed = new EmbedBuilder()
                .setColor("Red")
                .setDescription("❌ Tu dois être dans le même salon vocal que le bot pour lancer une musique.");
            return await interaction.followUp({ embeds: [embed], ephemeral: true });
        }

        try {
            const { track, playlist } = await interaction.client.player.play(voiceChannelMember, query, {
                requestedBy: interaction.user,
                nodeOptions: {
                    metadata: interaction,
                    volume: 70,
                    leaveOnStop: false,
                    leaveOnEnd: false,
                    leaveOnEmpty: false,
                    selfDeaf: true
                }
            });

            if (playlist) {
                const embed = new EmbedBuilder()
                    .setColor("Blue")
                    .setTitle("🎶 Playlist ajoutée")
                    .setDescription(`✅ **${playlist.title}** a été ajoutée avec succès !\nContient **${playlist.tracks.length} musiques**.`)
                    .setFooter({ text: `Demandée par ${interaction.user.username}`, iconURL: interaction.user.displayAvatarURL() });
                await interaction.followUp({ embeds: [embed] }); // PUBLIC
            } else {
                const embed = new EmbedBuilder()
                    .setColor("Green")
                    .setTitle("🎵 Musique ajoutée")
                    .setDescription(`✅ **${track.title}** a été ajoutée à la file d’attente.`)
                    .setFooter({ text: `Demandée par ${interaction.user.username}`, iconURL: interaction.user.displayAvatarURL() });
                await interaction.followUp({ embeds: [embed] }); // PUBLIC
            }

        } catch (err) {
            console.error(err);
            const embed = new EmbedBuilder()
                .setColor("Red")
                .setTitle("❌ Erreur")
                .setDescription("La musique n'a pas pu être lue. Vérifie le lien ou le nom.");
            await interaction.followUp({ embeds: [embed], ephemeral: true });
        }
    }
};
