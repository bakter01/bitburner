/** @param {NS} ns */
export async function main(ns) {
    ns.disableLog("ALL");
    ns.ui.openTail();
    ns.ui.resizeTail(580, 220);

    if (!ns.gang.inGang()) {
        ns.print("[HIBA] Még nem vagy tagja egy bűnbandának sem!");
        return;
    }

    const members = ns.gang.getMemberNames();
    const equipmentList = ns.gang.getEquipmentNames();

    // Tárgyak rendezése ÁR SZERINT (Level 1 legolcsóbbtól a Level N legdrágábbig)
    equipmentList.sort((a, b) => ns.gang.getEquipmentCost(a) - ns.gang.getEquipmentCost(b));

    let totalSpent = 0;
    let itemsBought = 0;

    ns.print(`=== GANG LEVEL-BASED EQUIP INDÍTÁSA ===`);
    ns.print(`Tagok száma: ${members.length}`);
    ns.print(`Elérhető felszerelések: ${equipmentList.length} db`);
    ns.print(`-------------------------------------------`);

    // Level-by-Level vásárlás: Először a legolcsóbb tárgyat kapja meg mindenki, utána a következőt
    for (const equip of equipmentList) {
        const type = ns.gang.getEquipmentType(equip);
        
        // Combat Gang esetén a Hacking Rootkit cuccokat kihagyjuk
        if (type === "Rootkit") continue;

        const cost = ns.gang.getEquipmentCost(equip);

        for (const member of members) {
            const myMoney = ns.getServerMoneyAvailable("home");

            if (myMoney >= cost) {
                const success = ns.gang.purchaseEquipment(member, equip);
                if (success) {
                    totalSpent += cost;
                    itemsBought++;
                    ns.print(`[BUY] ${member} -> ${equip} ($${ns.format.number(cost, 2)})`);
                }
            }
        }
    }

    ns.print(`-------------------------------------------`);
    ns.print(`=== VÁSÁRLÁS BEFEJEZVE ===`);
    ns.print(`Újonnan megvett tárgyak: ${itemsBought} db`);
    ns.print(`Összesen elköltve:        $${ns.format.number(totalSpent, 2)}`);
}