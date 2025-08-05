const { useQueue, QueueRepeatMode } = require("discord-player");
const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("loop")
        .setDescription("Active la répétition de la musique en cours ou de la file d'attente.")
        .setDMPermission(false)
        .setDefaultMemberPermissions(null)
        .addStringOption(opt =>
            opt
                .setName("option")
                .setDescription("Mode de répétition")
                .setRequired(true)
                .addChoices(
                    { name: "track", value: "track" },
                    { name: "queue", value: "queue" }
                )
        ),

    async run(interaction) {
        await interaction.deferReply(); // Réponse publique

        const queue = useQueue(interaction.guild.id);

        if (!queue || !queue.isPlaying()) {
            const embed = new EmbedBuilder()
                .setColor("Red")
                .setTitle("❌ Aucun son en cours")
                .setDescription("Le bot ne joue actuellement pas de musique.");
            return await interaction.followUp({ embeds: [embed], ephemeral: true });
        }

        const voiceChannelMember = interaction.member.voice.channel;
        const voiceChannelBot = (await interaction.guild.members.fetchMe()).voice.channel;

        if (!voiceChannelMember) {
            const embed = new EmbedBuilder()
                .setColor("Red")
                .setDescription("❌ Tu dois être dans un salon vocal pour utiliser cette commande !");
            return await interaction.followUp({ embeds: [embed], ephemeral: true });
        }

        if (voiceChannelBot && voiceChannelBot.id !== voiceChannelMember.id) {
            const embed = new EmbedBuilder()
                .setColor("Red")
                .setDescription("❌ Tu dois être dans le même salon vocal que le bot !");
            return await interaction.followUp({ embeds: [embed], ephemeral: true });
        }

        const option = interaction.options.getString("option");
        const currentMode = queue.repeatMode;

        let embed;

        if (option === "track") {
            if (currentMode === QueueRepeatMode.TRACK) {
                queue.setRepeatMode(QueueRepeatMode.OFF);
                embed = new EmbedBuilder()
                    .setColor("Orange")
                    .setTitle("🔁 Répétition désactivée")
                    .setDescription("La répétition de la piste a été désactivée.");
            } else {
                queue.setRepeatMode(QueueRepeatMode.TRACK);
                embed = new EmbedBuilder()
                    .setColor("Blue")
                    .setTitle("🔂 Piste en boucle")
                    .setDescription("La piste actuelle sera répétée en boucle.");
            }
        } else if (option === "queue") {
            if (currentMode === QueueRepeatMode.QUEUE) {
                queue.setRepeatMode(QueueRepeatMode.OFF);
                embed = new EmbedBuilder()
                    .setColor("Orange")
                    .setTitle("🔁 Répétition désactivée")
                    .setDescription("La répétition de la file d'attente a été désactivée.");
            } else {
                queue.setRepeatMode(QueueRepeatMode.QUEUE);
                embed = new EmbedBuilder()
                    .setColor("Blue")
                    .setTitle("🔁 File d'attente en boucle")
                    .setDescription("La file d'attente sera répétée en boucle.");
            }
        }

        embed.setFooter({
            text: `Demandée par ${interaction.user.username}`,
            iconURL: interaction.user.displayAvatarURL()
        });

        await interaction.followUp({ embeds: [embed] }); // Réponse publique
    }
};
