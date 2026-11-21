/** @param {NS} ns */
export async function main(ns) {
    ns.disableLog("ALL");
    
    let autoSell = ns.args[0] !== undefined ? Number(ns.args[0]) : 0;

    ns.print(`=== HACKNET AUTOMATIZÁLÓ INDÍTVA (Auto-Sell Pénzre: ${autoSell === 1 ? "BEKAPCSOLVA" : "KIKAPCSOLVA"}) ===`);
    
    // Open and configure the tail window (UI v3+)
    let HUDWidth = 580;
    let HUDHeight = 250;
    let XOffSet = 225;
    let YOffSet = 825;

    ns.ui.openTail();
    //ns.ui.moveTail(1920 - HUDWidth - XOffSet, 1080 - HUDHeight - YOffSet);
    ns.ui.resizeTail(HUDWidth, HUDHeight);
    
    while (true) {
        let budget = ns.getServerMoneyAvailable("home") * 0.25;

        // Ha a paraméter 1, kigyomláljuk a felesleges hasheket pénzért
        if (autoSell === 1) {
            try {
                let maxHash = ns.hacknet.hashCapacity();
                let currentHash = ns.hacknet.numHashes();
                
                if (maxHash > 0 && currentHash >= maxHash * 0.7) {
                    let soldCount = 0;
                    while (ns.hacknet.numHashes() >= maxHash * 0.5 && ns.hacknet.spendHashes("Sell for Money")) {
                        soldCount++;
                    }
                    if (soldCount > 0) {
                        ns.print(`[AUTO-SELL] Eladva ${soldCount} adag hash pénzért. Jelenlegi hash: ${ns.format.number(ns.hacknet.numHashes())}`);
                    }
                }
            } catch (e) {
                // Ha még nincs hash funkció, átlépi
            }
        }

        let serverCost = ns.hacknet.getPurchaseNodeCost();
        
        if (ns.hacknet.numNodes() < ns.hacknet.maxNumNodes() && serverCost <= budget) {
            let newNodeIndex = ns.hacknet.purchaseNode();
            ns.print(`Új Hacknet szerver vásárolva: #${newNodeIndex} ($${ns.format.number(serverCost)})`);
        } else {
            let cheapestType = "";
            let cheapestIndex = 0;
            let cheapestCost = Infinity;

            for (let i = 0; i < ns.hacknet.numNodes(); i++) {
                let levelCost = ns.hacknet.getLevelUpgradeCost(i, 1);
                let ramCost = ns.hacknet.getRamUpgradeCost(i, 1);
                let coreCost = ns.hacknet.getCoreUpgradeCost(i, 1);
                let cacheCost = ns.hacknet.getCacheUpgradeCost(i, 1); // <-- ITT VOLT A HIÁNYZÓ CACHE LEKÉRDEZÉS

                if (levelCost < cheapestCost) {
                    cheapestCost = levelCost;
                    cheapestIndex = i;
                    cheapestType = "level";
                }
                if (ramCost < cheapestCost) {
                    cheapestCost = ramCost;
                    cheapestIndex = i;
                    cheapestType = "ram";
                }
                if (coreCost < cheapestCost) {
                    cheapestCost = coreCost;
                    cheapestIndex = i;
                    cheapestType = "core";
                }
                if (cacheCost < cheapestCost) { // <-- ÉS ITT A FELTÉTEL
                    cheapestCost = cacheCost;
                    cheapestIndex = i;
                    cheapestType = "cache";
                }
            }

            if (cheapestCost <= budget && cheapestCost !== Infinity) {
                if (cheapestType === "level") {
                    ns.hacknet.upgradeLevel(cheapestIndex, 1);
                    ns.print(`Fejlesztve: Node #${cheapestIndex} Level +1 ($${ns.format.number(cheapestCost)})`);
                } else if (cheapestType === "ram") {
                    ns.hacknet.upgradeRam(cheapestIndex, 1);
                    ns.print(`Fejlesztve: Node #${cheapestIndex} RAM +1GB ($${ns.format.number(cheapestCost)})`);
                } else if (cheapestType === "core") {
                    ns.hacknet.upgradeCore(cheapestIndex, 1);
                    ns.print(`Fejlesztve: Node #${cheapestIndex} Core +1 ($${ns.format.number(cheapestCost)})`);
                } else if (cheapestType === "cache") { // <-- ITT PEDIG VÉGREHAJTJUK A CACHE UPGRADE-ET
                    ns.hacknet.upgradeCache(cheapestIndex, 1);
                    ns.print(`Fejlesztve: Node #${cheapestIndex} Cache +1 ($${ns.format.number(cheapestCost)})`);
                }
            }
        }

        await ns.sleep(500);
    }
}