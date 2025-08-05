const { Client, IntentsBitField, Collection } = require("discord.js");
const { Player } = require("discord-player");
const { YoutubeiExtractor } = require("discord-player-youtubei");
const { DefaultExtractors } = require("@discord-player/extractor");
require("dotenv").config();

const client = new Client({ intents: new IntentsBitField(3276799) });

const loadCommands = require("./loaders/loadCommands");
const loadEvents = require("./loaders/loadEvents");
const loadInteractions = require("./loaders/loadInteractions");

client.color = "#2f3136";
client.commands = new Collection();
client.interactions = new Collection();

client.player = new Player(client, {
    ytdlOptions: {
        filter: "audioonly",
        quality: "highestaudio",
        highWaterMark: 1 << 27,
        dlChunkSize: 0,
        requestOptions: {
            headers: {
                'User-Agent': 'Mozilla/5.0'
            }
        }
    }
});

(async () => {
    try {
        // Filtrage des extracteurs par défaut (sans YouTube)
        const filteredExtractors = DefaultExtractors.filter(ext => ext.name !== "YouTube");

        // Chargement des extracteurs sélectionnés
        await client.player.extractors.loadMulti(filteredExtractors);

        // Ajout de Youtubei manuellement
        await client.player.extractors.register(YoutubeiExtractor);

        console.log("✅ Extracteurs enregistrés : Spotify, SoundCloud, Youtubei (YouTube désactivé par défaut)");
    } catch (error) {
        console.error("❌ Erreur lors de l'enregistrement des extracteurs :", error);
    }


    loadCommands(client);
    loadEvents(client);
    loadInteractions(client);

    await client.login(process.env.DISCORD_TOKEN);
})();
