const { readSync, readdirSync } = require("fs"); 

module.exports = clients => {

    let count = 0;

    const dirsInteractions = readdirSync("./interactions/");

    for (const dirs of dirsInteractions) {
        const filesDirs = readdirSync(`./interactions/${dirs}/`).filter(f => f.endsWith(".js"));
        for (const files of filesDirs) {
            const interactions = require(`../interactions/${dirs}/${files}`);
            clients.interactions.set(interactions.name, interactions);
            count ++;
        }
    };

    console.log (`[Interactions] => ${count} loaded interactions `);
};