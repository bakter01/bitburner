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

    const targetCity = "Volhaven";
    const targetUniversity = "ZB Institute of Technology";
    const targetCourse = "Algorithms";

    const numSleeves = ns.sleeve.getNumSleeves();

    ns.print(`=== SLEEVE HACK XP FARM INDÍTVA (${numSleeves} Sleeve) ===`);

    while (true) {
        for (let i = 0; i < numSleeves; i++) {
            let info = ns.sleeve.getSleeve(i);

            // 1. Ha a Shock még magas (> 5%), először azt csökkentjük
            if (info.shock > 5) {
                let currentTask = ns.sleeve.getTask(i);
                if (!currentTask || currentTask.task !== "Shock Recovery") {
                    ns.sleeve.setToShockRecovery(i);
                    ns.print(`[Sleeve ${i}] Magas Shock (${info.shock.toFixed(1)}%). Váltás Shock Recovery-re.`);
                }
                continue;
            }

            // 2. Ha a Sync alacsony (< 50%), szinkronizálunk
            if (info.sync < 100) {
                let currentTask = ns.sleeve.getTask(i);
                if (!currentTask || currentTask.task !== "Synchronize") {
                    ns.sleeve.setToSynchronize(i);
                    ns.print(`[Sleeve ${i}] Alacsony Sync (${info.sync.toFixed(1)}%). Váltás Synchronize-ra.`);
                }
                continue;
            }

            // 3. UTAZÁS: Ha nincs Volhavenben, elutaztatjuk
            if (info.city !== targetCity) {
                if (ns.sleeve.travel(i, targetCity)) {
                    ns.print(`[Sleeve ${i}] Elutaztatva ide: ${targetCity}`);
                }
            }

            // 4. Egyetemre küldés Hack XP farmoláshoz
            let currentTask = ns.sleeve.getTask(i);
            
            // Csak akkor állítjuk be újra, ha még nem ezen a kurzuson tanul
            if (!currentTask || currentTask.type !== "CLASS" || currentTask.classType !== targetCourse) {
                let success = ns.sleeve.setToUniversityCourse(i, targetUniversity, targetCourse);
                if (success) {
                    ns.print(`[Sleeve ${i}] Tanulás elindítva: ${targetUniversity} - ${targetCourse}`);
                }
            }
        }

        await ns.sleep(5000);
    }
}