/** @param {NS} ns */
export async function main(ns) {
    ns.disableLog("ALL");

    const targetLevel = ns.args[0];
    const sleeveIndex = ns.args[1] !== undefined ? ns.args[1] : 0;

    if (!targetLevel || typeof targetLevel !== "number") {
        ns.tprint("[HIBA] Kérlek add meg a cél szintet az 1. argumentumban!");
        ns.tprint("Használat: run sleeve-gym.js  [sleeveIndex]");
        return;
    }

    const totalSleeves = ns.sleeve.getNumSleeves();

    let targetSleeves = [];
    if (sleeveIndex === -1) {
        for (let i = 0; i < totalSleeves; i++) targetSleeves.push(i);
    } else if (sleeveIndex >= 0 && sleeveIndex < totalSleeves) {
        targetSleeves.push(sleeveIndex);
    } else {
        ns.tprint("[HIBA] Érvénytelen Sleeve sorszám: " + sleeveIndex);
        return;
    }

    ns.ui.openTail();
    ns.ui.resizeTail(520, 280);

    ns.print("=== SLEEVE GYM TRAINER INDÍTÁSA ===");
    ns.print("Cél szint:     " + targetLevel);
    ns.print("Cél Sleeve-ek: " + targetSleeves.join(", "));
    ns.print("----------------------------------------");

    const gymPreference = ["Powerhouse Gym", "Iron Gym", "Crush Fitness"];

    const combatStats = [
        { key: "strength",  statType: "str", name: "STR" },
        { key: "defense",   statType: "def", name: "DEF" },
        { key: "dexterity", statType: "dex", name: "DEX" },
        { key: "agility",   statType: "agi", name: "AGI" }
    ];

    while (true) {
        let allCompleted = true;

        for (const slv of targetSleeves) {
            const sleeveData = ns.sleeve.getSleeve(slv);

            let lowestStatObj = null;
            let lowestStatLevel = Infinity;

            for (const statObj of combatStats) {
                // A UI-on látható effektív szint pontos helye: sleeveData.skills[key]
                let currentLevel = 1;
                if (sleeveData.skills && sleeveData.skills[statObj.key] !== undefined) {
                    currentLevel = sleeveData.skills[statObj.key];
                } else if (sleeveData[statObj.key] !== undefined) {
                    currentLevel = sleeveData[statObj.key];
                }

                if (currentLevel < targetLevel && currentLevel < lowestStatLevel) {
                    lowestStatLevel = currentLevel;
                    lowestStatObj = statObj;
                }
            }

            if (!lowestStatObj) {
                continue;
            }

            allCompleted = false;

            let success = false;
            let chosenGym = "";

            for (const gym of gymPreference) {
                if (ns.sleeve.setToGymWorkout(slv, gym, lowestStatObj.statType)) {
                    chosenGym = gym;
                    success = true;
                    break;
                }
            }

            if (success) {
                ns.print("[EDZÉS] Sleeve #" + slv + " -> " + chosenGym + " - " + lowestStatObj.name + ": " + lowestStatLevel + "/" + targetLevel);
            } else {
                ns.print("[WARN] Sleeve #" + slv + " edzése nem indítható el.");
            }
        }

        if (allCompleted) {
            ns.print("----------------------------------------");
            ns.print("[KÉSZ] Minden kijelölt Sleeve elérte a(z) " + targetLevel + " harci szintet!");
            break;
        }

        await ns.sleep(3000);
    }
}