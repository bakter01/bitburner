/** @param {NS} ns */
export async function main(ns) {
    ns.disableLog("ALL");
    ns.ui.openTail();
    ns.ui.resizeTail(400, 250);

    const targetLevel = ns.args[0] ? Number(ns.args[0]) : 50;
    const location = "Powerhouse Gym";

    // Összekötjük a rövid API neveket a player.skills objektum kulcsaival
    const statMap = [
        { api: "str", key: "strength", label: "Strength" },
        { api: "def", key: "defense", label: "Defense" },
        { api: "dex", key: "dexterity", label: "Dexterity" },
        { api: "agi", key: "agility", label: "Agility" }
    ];

    while (true) {
        const player = ns.getPlayer();

        let lowestStat = null;
        let lowestLevel = Infinity;

        for (const item of statMap) {
            const currentLevel = player.skills[item.key];
            if (currentLevel < lowestLevel) {
                lowestLevel = currentLevel;
                lowestStat = item;
            }
        }

        ns.clearLog();
        ns.print(`=== TRAINER SCRIPT (BN4) ===`);
        ns.print(`Célszint: ${targetLevel}`);
        ns.print(`----------------------------`);
        for (const item of statMap) {
            ns.print(` ${item.label.padEnd(10)}: ${player.skills[item.key]} / ${targetLevel}`);
        }
        ns.print(`----------------------------`);

        if (lowestLevel >= targetLevel) {
            ns.print(`[KÉSZ] Minden harci stat elérte a(z) ${targetLevel} szintet!`);
            ns.singularity.stopAction();
            return;
        }

        const currentWork = ns.singularity.getCurrentWork();
        const isGyming = currentWork && currentWork.type === "CLASS" && currentWork.classType === lowestStat.api;

        if (!isGyming) {
            // Itt a rövidített nevet ("str", "def", stb.) adjuk át
            const success = ns.singularity.gymWorkout(location, lowestStat.api, false);
            if (!success) {
                ns.print(`[HIBA] Nem sikerült edzeni itt: ${location} (${lowestStat.label})`);
                ns.print(`Ellenőrizd, hogy van-e elég pénzed a konditeremre!`);
            }
        }

        await ns.sleep(2000);
    }
}