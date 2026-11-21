/** @param {NS} ns */
export async function main(ns) {
    ns.disableLog("ALL");

    // Argumentumok feldolgozása alapértelmezett értékekkel
    const crimeName = ns.args[0] ? String(ns.args[0]) : "Homicide";
    const sleeveIndex = ns.args[1] !== undefined ? ns.args[1] : -1;

    const totalSleeves = ns.sleeve.getNumSleeves();

    // Cél Sleeve-ek meghatározása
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
    ns.ui.resizeTail(500, 220);

    ns.print("=== SLEEVE CRIME CONTROLLER ===");
    ns.print("Bűncselekmény: " + crimeName);
    ns.print("Cél Sleeve-ek: " + targetSleeves.join(", "));
    ns.print("----------------------------------------");

    // Feladat kiosztása
    let countSuccess = 0;

    for (const slv of targetSleeves) {
        const success = ns.sleeve.setToCommitCrime(slv, crimeName);
        if (success) {
            ns.print("[OK] Sleeve #" + slv + " -> Crime: " + crimeName);
            countSuccess++;
        } else {
            ns.print("[HIBA] Sleeve #" + slv + " nem tudja elindítani ezt: " + crimeName);
        }
    }

    ns.print("----------------------------------------");
    ns.print("[KÉSZ] Sikeresen beállítva " + countSuccess + "/" + targetSleeves.length + " Sleeve-nél.");
}