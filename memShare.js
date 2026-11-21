/** @param {NS} ns */
export async function main(ns) {
    ns.disableLog("ALL");

    // Beolvassuk az első paramétert (GB mennyiség)
    let gbToShare = ns.args[0];

    // Open and configure the tail window (UI v3+)
    let HUDWidth = 580;
    let HUDHeight = 250;
    let XOffSet = 225;
    let YOffSet = 825;

    ns.ui.openTail();
    ns.ui.resizeTail(HUDWidth, HUDHeight);       

    // Ha nem adtak meg paramétert, vagy érvénytelen, kérjünk be egy alapértéket (pl. 300 GB)
    if (!gbToShare || isNaN(gbToShare) || gbToShare <= 0) {
        ns.tprint("Hiba: Kérlek add meg paraméterül a megosztandó memória mennyiségét GB-ban! (Pl.: run memShare.js 300)");
        return;
    }

    ns.print(`=== MEMÓRIA MEGOSZTÁS INDÍTVA (${gbToShare} GB) ===`);

    // Végtelen ciklus, amíg le nem állítják a scriptet
    while (true) {
        // A ns.share() egy cikluson keresztül osztja meg a memóriát a frakció reputáció boostolására
        // Visszatérési értéke boolean, vagy vár a következő ciklus végéig
        await ns.share();
    }
}