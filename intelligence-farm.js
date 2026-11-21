/** @param {NS} ns */
export async function main(ns) {
    ns.disableLog("ALL");

    const cities = ["Sector-12", "Aevum", "Volhaven", "Chongqing", "New Tokyo", "Ishima"];
    const minMoneyThreshold = 1e9; // 1 milliárd dollár alatt megáll, hogy ne költsön el mindent

    ns.print("=== INTELLIGENCE FARM INDÍTVA ===");

    while (true) {
        // Végigmegyünk a városokon
        for (let city of cities) {
            // Ellenőrizzük, hogy van-e elég pénzünk a bankszámlán (vagy a kéznél lévő cash-ből)
            let playerMoney = ns.getServerMoneyAvailable("home");

            if (playerMoney < minMoneyThreshold) {
                ns.print(`[FIGYELEM] A pénz ($${playerMoney.toLocaleString()}) a biztonsági határ alatt van! Várakozás...`);
                // Várakozunk 30 másodpercet, mielőtt újra próbálnánk
                await ns.sleep(30000);
                // Visszaugrunk a ciklus elejére, hogy újra ellenőrizze a pénzt
                continue;
            }

            // Utazás a következő városba (ez adja az Intelligence XP-t)
            let success = ns.singularity.travelToCity(city);

            if (success) {
                ns.print(`[UTAZÁS] Sikeres utazás ide: ${city}`);
            }

            // Kicsi várakozás az utazások között, hogy ne terhelje túl a CPU-t / API-t
            await ns.sleep(200);
        }
    }
}