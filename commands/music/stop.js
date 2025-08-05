const { useQueue } = require("discord-player");
const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("stop")
        .setDescription("Stop permet d'arrêter de jouer de la musique.")
        .setDMPermission(false)
        .setDefaultMemberPermissions(null),

    async run(interaction) {
        const queue = useQueue(interaction.guild.id);

        if (!queue || !queue.isPlaying()) 
            return await interaction.reply("Le bot ne joue actuellement pas de musique.");

        const voiceChannelMember = interaction.member.voice.channel;
        const voiceChannelBot = (await interaction.guild.members.fetchMe()).voice.channel;

        if (!voiceChannelMember) {
            return await interaction.followUp("Tu n'es actuellement pas dans un salon vocal pour écouter de la musique, connecte-toi à un salon pour écouter de la musique !");
        }

        if (voiceChannelBot && voiceChannelBot.id !== voiceChannelMember.id) {
            return await interaction.followUp("Tu n'es pas dans le même channel que le bot pour écouter de la musique !");
        }

        // Stop la musique et supprime la queue
        queue.node.stop();
        queue.delete();

        // Embed de confirmation stop
        const embedStop = new EmbedBuilder()
            .setColor("Red")
            .setTitle("⏹️ Musique arrêtée")
            .setDescription("La lecture a bien été arrêtée.")
            .setFooter({ text: `Demandée par ${interaction.user.username}`, iconURL: interaction.user.displayAvatarURL() });

        await interaction.reply({ embeds: [embedStop] });

    }
};
