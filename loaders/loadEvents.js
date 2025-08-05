const { readdirSync } = require("fs");

module.exports = client => {
    let count = 0;

    // Récupération de tous les sous-dossiers dans le dossier "events"
    const dirsEvents = readdirSync("./events/");

    // Parcours de chaque sous-dossier trouvé
    for (const dirs of dirsEvents) {
        const filesDirs = readdirSync(`./events/${dirs}/`).filter(f => f.endsWith(".js"));
        for (const files of filesDirs) {
            const event = require(`../events/${dirs}/${files}`);

            // Gestion des événements de musique
            if (dirs === "music") {
                client.player.events.on(event.name, (...args) => event.run(client, ...args));
            }
            // Autres événements généraux
            else {
                client.on(event.name, (...args) => event.run(client, ...args));
            }

            count++;
        }
    }

    console.log(`[Events] => ${count} événements chargés.`);
};
