/** @param {NS} ns */
export async function main(ns) {
    ns.disableLog("ALL");

    // 0 = Normál üzemmód (Pénz/Respect farmolás)
    // 1 = Territory üzemmód (Power építés + Háziháború)
    const modeArg = ns.args[0];
    const isTerritoryMode = (modeArg === 1 || modeArg === "1" || modeArg === true || modeArg === "true");

    // Open and configure the tail window (UI v3+)
    let HUDWidth = 580;
    let HUDHeight = 250;
    let XOffSet = 225;
    let YOffSet = 825;

    ns.ui.openTail();
    ns.ui.moveTail(1920 - HUDWidth - XOffSet, 1080 - HUDHeight - YOffSet);
    ns.ui.resizeTail(HUDWidth, HUDHeight);

    if (!ns.gang.inGang()) {
        ns.print("[HIBA] Még nem vagy tagja egy Gang-nek sem!");
        return;
    }

    // BEÁLLÍTÁSOK
    const ASCEND_MULT_THRESHOLD = 1.20; // 20%+ stat növekedésnél automatikusan ascendel
    const MIN_STAT_TRAIN = 100;          // Ennyi alap harci stat alatt CSAK edzenek
    const DESIRED_WANTED_PENALTY = 0.85; // Ha a Wanted Penalty 85% alá esik, tisztítjuk a hírnevet
    const WARFARE_WIN_CHANCE = 0.85;     // 85% feletti győzelmi esélynél bekapcsolja a Warfare-t
    const EQUIP_BY_MULTI = 10.00;        // Ha 10X több pénzem van, mint a megveendő equipment, akkor megveszi

    while (true) {
        const myGang = ns.gang.getGangInformation();
        const members = ns.gang.getMemberNames();
        const allGangs = ns.gang.getAllGangInformation();

        // Singularity API hívás a PONTOS Faction Reputációhoz
        let factionRep = 0;
        try {
            factionRep = ns.singularity.getFactionRep(myGang.faction);
        } catch (e) {
            factionRep = 0;
        }

        // 1. TOBORZÁS (Auto-Recruit GoonXXX formátumban)
        if (ns.gang.canRecruitMember()) {
            let index = members.length + 1;
            let name = `Goon${String(index).padStart(3, "0")}`;
            if (ns.gang.recruitMember(name)) {
                ns.print(`[TOBORZÁS] Új tag felvéve: ${name}`);
            }
        }

        // 2. TERÜLETHÁBORÚS ESÉLYEK SZÁMÍTÁSA
        let lowestWinChance = 1.0;
        let activeRivals = 0;
        for (let otherName in allGangs) {
            if (otherName !== myGang.faction && allGangs[otherName].territory > 0) {
                activeRivals++;
                let chance = ns.gang.getChanceToWinClash(otherName);
                if (chance < lowestWinChance) {
                    lowestWinChance = chance;
                }
            }
        }

        if (activeRivals === 0 || myGang.territory >= 1) {
            lowestWinChance = 1.0;
        }

        // Tényleges Clash / Összecsapás bekapcsolása, ha elég jó az esély és még nincs 100% terület
        if (myGang.territory < 1 && lowestWinChance >= WARFARE_WIN_CHANCE && !myGang.territoryWarfareEngaged) {
            ns.gang.setTerritoryWarfare(true);
            ns.print(`[WARFARE] Területháború BEKAPCSOLVA! Győzelmi esély: ${(lowestWinChance * 100).toFixed(1)}%`);
        } else if ((myGang.territory >= 1 || lowestWinChance < WARFARE_WIN_CHANCE) && myGang.territoryWarfareEngaged) {
            ns.gang.setTerritoryWarfare(false);
            ns.print(`[WARFARE] Területháború KIKAPCSOLVA.`);
        }

        // 3. KÖRÖZÉSI SZINT CSÖKKENTÉS FELTÉTEL
        let needVigilante = false;
        if (myGang.wantedPenalty < DESIRED_WANTED_PENALTY && myGang.wantedLevel > 1) {
            needVigilante = true;
        }

        // 4. TAGOK EGYÉNI KEZELÉSE
        for (let i = 0; i < members.length; i++) {
            let name = members[i];
            let info = ns.gang.getMemberInformation(name);

            // A) AUTOMATIKUS ASCENSION
            let ascResult = ns.gang.getAscensionResult(name);
            if (ascResult) {
                let avgMult = (ascResult.str + ascResult.def + ascResult.dex + ascResult.agi) / 4;
                if (avgMult >= ASCEND_MULT_THRESHOLD) {
                    if (ns.gang.ascendMember(name)) {
                        ns.print(`[ASCEND] \({name} újraindítva! Új szorzó átlag: x\){avgMult.toFixed(2)}`);
                        ns.gang.setMemberTask(name, "Train Combat");
                        continue;
                    }
                }
            }

            // B) FELSZERELÉS ÉS AUGMENTATIONS
            let equipNames = ns.gang.getEquipmentNames();
            for (let equip of equipNames) {
                let cost = ns.gang.getEquipmentCost(equip);
                let type = ns.gang.getEquipmentType(equip);
                
                if (type !== "Rootkit" && ns.getServerMoneyAvailable("home") > cost * EQUIP_BY_MULTI) {
                    ns.gang.purchaseEquipment(name, equip);
                }
            }

            // C) INTELLIGENS FELADATKIOSZTÁS
            info = ns.gang.getMemberInformation(name);
            let avgCombatStat = (info.str + info.def + info.dex + info.agi) / 4;

            if (avgCombatStat < MIN_STAT_TRAIN) {
                if (info.task !== "Train Combat") ns.gang.setMemberTask(name, "Train Combat");
            } else if (needVigilante && i % 3 === 0) {
                if (info.task !== "Vigilante Justice") ns.gang.setMemberTask(name, "Vigilante Justice");
            } else if (isTerritoryMode && myGang.territory < 1 && avgCombatStat >= 300) {
                // Helyi feladatra állítás, ha TERRITORY ÜZEMMÓDBAN VAGYUNK
                if (info.task !== "Territory Warfare") ns.gang.setMemberTask(name, "Territory Warfare");
            } else {
                let success = false;

                // NORMÁL ÜZEMMÓD: Pénz és Respect termelés
                if (avgCombatStat >= 800) {
                    success = ns.gang.setMemberTask(name, "Human Trafficking");
                }
                
                if (!success && avgCombatStat >= 500) {
                    success = ns.gang.setMemberTask(name, "Traffick Illegal Arms");
                }

                if (!success && avgCombatStat >= 300) {
                    success = ns.gang.setMemberTask(name, "Terrorism");
                }

                if (!success) {
                    success = ns.gang.setMemberTask(name, "Strongarm Civilians");
                }

                if (!success && info.task === "Unassigned") {
                    ns.gang.setMemberTask(name, "Train Combat");
                }
            }
        }

        // LOG FRISSÍTÉSE
        ns.clearLog();
        ns.print(`=== GANG MANAGER STATUS ===`);
        ns.print(`Üzemmód:           ${isTerritoryMode ? "TERRITORY (Power Építés)" : "NORMÁL (Pénz/Respect)"}`);
        ns.print(`Tagok száma:       ${members.length} / 12`);
        ns.print(`Gang Respect:      ${ns.format.number(myGang.respect, 2)}`);
        ns.print(`Faction Reputation: ${ns.format.number(factionRep, 2)}`);
        ns.print(`Wanted Penalty:    ${(myGang.wantedPenalty * 100).toFixed(1)}%`);
        ns.print(`Terület (Territory): ${(myGang.territory * 100).toFixed(2)}%`);
        ns.print(`Warfare Győzelem:   ${(lowestWinChance * 100).toFixed(1)}%`);
        ns.print(`---------------------------------`);

        await ns.sleep(2000);
    }
}