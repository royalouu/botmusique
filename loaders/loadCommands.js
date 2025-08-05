const { readdirSync } = require("fs");

module.exports = client => {
    let count = 0;

    const dirsCommands = readdirSync("./commands/");

    for (const dirs of dirsCommands) {
        const filesDirs = readdirSync(`./commands/${dirs}/`).filter(f => f.endsWith(".js"));
        for (const files of filesDirs) {
            const command = require(`../commands/${dirs}/${files}`);

            // Vérifie si la commande contient bien un objet 'data' avec 'name'
            if (command.data && command.data.name) {
                client.commands.set(command.data.name, command);
                count++;
            } else {
                console.error(`La commande dans ${files} ne contient pas de 'data' valide.`);
            }
        }
    }

    console.log(`[Commands] => ${count} commandes chargées.`);
};
