/** @param {NS} ns */
export async function main(ns) {
    ns.disableLog("ALL");
    ns.ui.openTail();
    ns.ui.resizeTail(580, 220);

    const prefix = "pserv-";
    const maxServers = ns.cloud.getServerLimit();
    const baseRam = 4;

    let maxUpgradeRam = 1048576;
    try {
        if (typeof ns.cloud.getMaxRam === "function") {
            maxUpgradeRam = ns.cloud.getMaxRam();
        }
    } catch (e) {}

    let currentServers = ns.cloud.getServerNames();

    // 1. Meghatározzuk a jelenlegi maximális RAM szintet a meglévő szerverek között
    let highestCurrentRam = baseRam;
    for (let s of currentServers) {
        let r = ns.getServer(s).maxRam;
        if (r > highestCurrentRam) {
            highestCurrentRam = r;
        }
    }

    // A cél RAM: a legmagasabb meglévő RAM duplája (ha még nincs szerver, a baseRam)
    let targetRam = (currentServers.length === 0) ? baseRam : highestCurrentRam * 2;

    if (targetRam > maxUpgradeRam) {
        ns.print("[!] Minden szerver elérte a maximálisan megvásárolható RAM-ot!");
        return;
    }

    // 2. Kiszámoljuk a teljes költséget
    let totalCost = 0;
    let missingServers = maxServers - currentServers.length;

    // Hiányzó szerverek megvásárlása (baseRam-mal)
    if (missingServers > 0) {
        totalCost += missingServers * ns.cloud.getServerCost(baseRam);
    }

    // Meglévő szerverek fejlesztése targetRam szintre
    for (let s of currentServers) {
        let currentRam = ns.getServer(s).maxRam;
        if (currentRam < targetRam) {
            totalCost += ns.cloud.getServerUpgradeCost(s, targetRam);
        }
    }

    // Hiányzó szerverek fejlesztése baseRam -> targetRam szintre
    if (missingServers > 0 && targetRam > baseRam) {
        for (let i = 0; i < missingServers; i++) {
            let tempName = `${prefix}temp`;
            totalCost += ns.cloud.getServerUpgradeCost(tempName, targetRam);
        }
    }

    // 3. Részletes tájékoztatás és megerősítés kérése
    ns.clearLog();
    ns.print(`=== SZERVER VÁSÁRLÁS & FEJLESZTÉS TERV ===`);
    ns.print(`Jelenlegi szerverek száma: ${currentServers.length} / ${maxServers}`);
    ns.print(`Cél RAM szint szerverenként: ${targetRam} GB`);
    ns.print(`Becsült összköltség:         $${ns.format.number(totalCost, 2)}`);
    ns.print(`Jelenlegi egyenleged:         $${ns.format.number(ns.getServerMoneyAvailable("home"), 2)}`);
    ns.print(`--------------------------------------------------`);

    const promptMessage = `Kívánod indítani a vásárlást/fejlesztést?\n\n` +
        `• Cél: ${maxServers} db ${targetRam} GB-os szerver\n` +
        `• Teljes költség: $${ns.format.number(totalCost, 2)}`;

    // A JAVÍTOTT SOR: type: "boolean" használata "confirm" helyett
    const confirmed = await ns.prompt(promptMessage, { type: "boolean" });

    if (!confirmed) {
        ns.print("[CANCEL] A folyamatot megszakítottad. A script leáll.");
        return;
    }

    ns.print("[OK] Megerősítés megkapva. Vásárlási és fejlesztési ciklus indítása...\n");

    // 4. VÁSÁRLÁSI ÉS FEJLESZTÉSI CIKLUS
    while (true) {
        currentServers = ns.cloud.getServerNames();
        let money = ns.getServerMoneyAvailable("home");

        // 1. FÁZIS: Vásárlás, amíg nincs meg a 25 db
        if (currentServers.length < maxServers) {
            let cost = ns.cloud.getServerCost(baseRam);
            if (money >= cost) {
                let indexStr = String(currentServers.length).padStart(2, "0");
                let name = `${prefix}${indexStr}`;
                let bought = ns.cloud.purchaseServer(name, baseRam);
                if (bought) {
                    ns.print(`[VÁSÁRLÁS] ${name} (${baseRam} GB) megvéve.`);
                }
                await ns.sleep(50);
            } else {
                ns.clearLog();
                ns.print(`=== VÁRAKOZÁS PÉNZRE (VÁSÁRLÁS) ===`);
                ns.print(`Szerverek: ${currentServers.length} / ${maxServers}`);
                ns.print(`Hiányzik még: $${ns.format.number(cost - money, 2)}`);
                await ns.sleep(3000);
            }
        } 
        // 2. FÁZIS: Upgrade, amíg mind a 25 szerver el nem éri a targetRam-ot
        else {
            let lowestRam = Infinity;
            let targetServer = null;

            for (let s of currentServers) {
                let r = ns.getServer(s).maxRam;
                if (r < lowestRam) {
                    lowestRam = r;
                    targetServer = s;
                }
            }

            // LEÁLLÁSI FELTÉTEL: Mind a 25 szerver elérte a kívánt targetRam szintet!
            if (lowestRam >= targetRam) {
                ns.clearLog();
                ns.print(`=== FOLYAMAT BEFEJEZVE ===`);
                ns.print(`Mind a ${maxServers} szerver sikeresen elérte a(z) ${targetRam} GB szintet!`);
                ns.print(`A script leáll.`);
                return;
            }

            let upgradeCost = ns.cloud.getServerUpgradeCost(targetServer, targetRam);

            if (money >= upgradeCost) {
                let success = ns.cloud.upgradeServer(targetServer, targetRam);
                if (success) {
                    ns.print(`[UPGRADE] ${targetServer} -> ${targetRam} GB ($${ns.format.number(upgradeCost, 2)})`);
                }
                await ns.sleep(50);
            } else {
                ns.clearLog();
                ns.print(`=== VÁRAKOZÁS PÉNZRE (UPGRADE) ===`);
                ns.print(`Fejlesztés alatt: ${targetServer} (${lowestRam} GB -> ${targetRam} GB)`);
                ns.print(`Ár: $${ns.format.number(upgradeCost, 2)} | Hiányzik: $${ns.format.number(upgradeCost - money, 2)}`);
                await ns.sleep(3000);
            }
        }
    }
}