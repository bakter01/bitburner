/** @param {NS} ns */
export async function main(ns) {
    ns.disableLog("ALL");

    // Open and configure the tail window (UI v3+)
    let HUDWidth = 580;
    let HUDHeight = 250;
    let XOffSet = 225;
    let YOffSet = 825;

    ns.ui.openTail();
    ns.ui.resizeTail(HUDWidth, HUDHeight);    

    const numSleeves = ns.sleeve.getNumSleeves();

    // Gym beállítások (Sector-12 / Powerhouse Gym) - 1..4 Sleeve-ekhez
    const gymCity = "Sector-12";
    const gymName = "Powerhouse Gym";
    const gymStats = ["str", "def", "dex", "agi"];

    // Egyetem beállítások (Volhaven / ZB University) - 5. és többi Sleeve-ekhez
    const uniCity = "Volhaven";
    const uniName = "ZB Institute of Technology";
    const charismaCourse = "Leadership"; // Charisma növelésére szolgáló kurzus a ZB-n
    const hackCourse = "Algorithms";       // Hackelés növelésére szolgáló kurzus

    ns.print(`=== SLEEVE MAIN MANAGER INDÍTVA (${numSleeves} Sleeve) ===`);

    while (true) {
        for (let i = 0; i < numSleeves; i++) {
            let info = ns.sleeve.getSleeve(i);

            // 1. Shock kezelés (ha > 1%)
            if (info.shock > 1) {
                let currentTask = ns.sleeve.getTask(i);
                if (!currentTask || currentTask.task !== "Shock Recovery") {
                    ns.sleeve.setToShockRecovery(i);
                    ns.print(`[Sleeve ${i + 1}] Magas Shock (${info.shock.toFixed(1)}%). Váltás Shock Recovery-re.`);
                }
                continue;
            }

            // 2. Szinkronizálás (ha < 50%)
            if (info.sync < 50) {
                let currentTask = ns.sleeve.getTask(i);
                if (!currentTask || currentTask.task !== "Synchronize") {
                    ns.sleeve.setToSynchronize(i);
                    ns.print(`[Sleeve ${i + 1}] Alacsony Sync (${info.sync.toFixed(1)}%). Váltás Synchronize-ra.`);
                }
                continue;
            }

            // --- 1-4. SLEEVE (I = 0, 1, 2, 3): HARCI STATOK EDZÉSE (Sector-12) ---
            if (i < 4) {
                const targetStat = gymStats[i]; // 0 -> Str, 1 -> Def, 2 -> Dex, 3 -> Agi

                if (info.city !== gymCity) {
                    if (ns.sleeve.travel(i, gymCity)) {
                        ns.print(`[Sleeve ${i + 1}] Utazás ide: ${gymCity}`);
                    }
                }

                let currentTask = ns.sleeve.getTask(i);
                if (!currentTask || currentTask.type !== "CLASS" || currentTask.gymStat !== targetStat) {
                    let success = ns.sleeve.setToGymWorkout(i, gymName, targetStat);
                    if (success) {
                        ns.print(`[Sleeve ${i + 1}] Edzés indítva: ${gymName} (${targetStat})`);
                    }
                }
            } 
            // --- 5. SLEEVE (I = 4): CHARISMA EDZÉSE (Volhaven / ZB University) ---
            else if (i === 4) {
                if (info.city !== uniCity) {
                    if (ns.sleeve.travel(i, uniCity)) {
                        ns.print(`[Sleeve ${i + 1}] Utazás ide: ${uniCity}`);
                    }
                }

                let currentTask = ns.sleeve.getTask(i);
                if (!currentTask || currentTask.type !== "CLASS" || currentTask.classType !== charismaCourse) {
                    let success = ns.sleeve.setToUniversityCourse(i, uniName, charismaCourse);
                    if (success) {
                        ns.print(`[Sleeve ${i + 1}] Tanulás indítva: ${uniName} (${charismaCourse})`);
                    }
                }
            }
            // --- TÖBBI SLEEVE (I >= 5): HACKELÉS EDZÉSE (Volhaven / ZB University) ---
            else {
                if (info.city !== uniCity) {
                    if (ns.sleeve.travel(i, uniCity)) {
                        ns.print(`[Sleeve ${i + 1}] Utazás ide: ${uniCity}`);
                    }
                }

                let currentTask = ns.sleeve.getTask(i);
                if (!currentTask || currentTask.type !== "CLASS" || currentTask.classType !== hackCourse) {
                    let success = ns.sleeve.setToUniversityCourse(i, uniName, hackCourse);
                    if (success) {
                        ns.print(`[Sleeve ${i + 1}] Tanulás indítva: ${uniName} (${hackCourse})`);
                    }
                }
            }
        }

        await ns.sleep(5000);
    }
}