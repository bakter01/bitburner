/** @param {NS} ns */
export async function main(ns) {
    ns.disableLog("ALL");
    ns.ui.openTail();
    ns.ui.resizeTail(580, 220);

    let argVal = ns.args[0] !== undefined ? Number(ns.args[0]) : 0;

    if (isNaN(argVal) || argVal < -20 || argVal > 20) {
        ns.print(`[!] Hiba: A paraméternek -20 és +20 közötti számnak kell lennie!`);
        return;
    }

    const targetScript = "Crawler.js";

    if (!ns.fileExists(targetScript, "home")) {
        ns.print(`[!] Hiba: A '${targetScript}' nem található!`);
        return;
    }

    ns.print(`=== RepeatCrawler Indítva ===`);
    ns.print(` Cél script: ${targetScript} | Paraméter: ${argVal}`);

    while (true) {
        const timeString = new Date().toLocaleTimeString();

        // 1. Indítás
        const pid = ns.exec(targetScript, "home", 1, argVal);

        if (pid > 0) {
            ns.print(`[${timeString}] ${targetScript} elindítva (PID: ${pid})`);

            // 2. Megvárjuk, amíg a Crawler.js végez
            while (ns.isRunning(pid)) {
                await ns.sleep(500);
            }

            // 3. Bezárjuk a Crawler.js tail ablakát, ha nyitva maradt
            ns.ui.closeTail(pid);
            ns.print(`[${timeString}] ${targetScript} lefutott, ablak bezárva.`);
        } else {
            ns.print(`[!] Nem sikerült elindítani a ${targetScript}-t!`);
        }

        await ns.sleep(60 * 1000);
    }
}