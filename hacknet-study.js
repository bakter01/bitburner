/** @param {NS} ns */
export async function main(ns) {
    ns.disableLog("ALL");
    
    // Beolvassuk a paramétert (0-100), alapértelmezésben 0% (azonnal elkölt mindent feljebb)
    let targetPercent = ns.args[0] !== undefined ? Number(ns.args[0]) : 0;
    
    // Biztosítjuk, hogy a paraméter 0 és 100 között legyen
    if (targetPercent < 0) targetPercent = 0;
    if (targetPercent > 100) targetPercent = 100;
        
    // Open and configure the tail window (UI v3+)
    let HUDWidth = 580;
    let HUDHeight = 250;
    let XOffSet = 225;
    let YOffSet = 825;

    ns.ui.openTail();
    //ns.ui.moveTail(1920 - HUDWidth - XOffSet, 1080 - HUDHeight - YOffSet);
    ns.ui.resizeTail(HUDWidth, HUDHeight);
    
    ns.print(`=== HASH IMPROVE STUDYING INDÍTVA (Cél maradék: ${targetPercent}%) ===`);

    while (true) {
        try {
            let maxHash = ns.hacknet.hashCapacity();
            let currentHash = ns.hacknet.numHashes();

            // Kiszámoljuk a cél hash mennyiséget a megadott százalék alapján
            let targetHash = maxHash * (targetPercent / 100);

            // Ha a jelenlegi hash meghaladja a célszázalékot, elköltjük tanulás fejlesztésre
            if (maxHash > 0 && currentHash > targetHash) {
                let spentCount = 0;
                // Addig költjük, amíg a hash eléri vagy alá nem ismeri a célszázalékot, 
                // vagy amíg sikerül a tranzakció ("Improve Studying")
                while (ns.hacknet.numHashes() > targetHash && ns.hacknet.spendHashes("Improve Studying")) {
                    spentCount++;
                }
                
                if (spentCount > 0) {
                    ns.print(`Elköltve ${spentCount} adag hash tanulásra. Jelenlegi hash: ${ns.format.number(ns.hacknet.numHashes())} / ${ns.format.number(maxHash)}`);
                }
            }
        } catch (e) {
            // Ha még nincs hash funkció, átlépi
        }

        // Fél másodpercenként fut le újra, hogy folyamatosan és pontosan tartsa a szintet
        await ns.sleep(500);
    }
}