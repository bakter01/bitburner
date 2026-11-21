/** @param {NS} ns */
export async function main(ns) {
    ns.disableLog("ALL");

    // Open and configure the tail window (UI v3+)
    let HUDWidth = 580;
    let HUDHeight = 250;
    let XOffSet = 225;
    let YOffSet = 825;

    ns.ui.openTail();
    //ns.ui.moveTail(1920 - HUDWidth - XOffSet, 1080 - HUDHeight - YOffSet);
    ns.ui.resizeTail(HUDWidth, HUDHeight);

    const cities = ["Sector-12", "Aevum", "Volhaven", "Chongqing", "New Tokyo", "Ishima"];
    const divisionName = "Agriculture";

    ns.print("=== CORPORATION AGRICULTURE MANAGER INDÍTVA ===");

    while (true) {
        await ns.sleep(5000);

        let corp = ns.corporation.getCorporation();

        if (!corp.divisions.includes(divisionName)) {
            ns.print(`[HIBA] A(z) ${divisionName} divízió még nem létezik!`);
            continue;
        }

        // B3.0 kompatibilis konstansok lekérése
        const constants = ns.corporation.getConstants();
        const officeCost = constants.officeInitialCost || 4e9; // ~4B$ az új iroda
        const warehouseCost = constants.warehouseInitialCost || 5e9; // ~5B$ az új raktár

        for (let city of cities) {
            let div = ns.corporation.getDivision(divisionName);

            // 1. Iroda megnyitása, ha még nincs
            if (!div.cities.includes(city)) {
                if (ns.corporation.getCorporation().funds >= officeCost) {
                    ns.corporation.expandCity(divisionName, city);
                    ns.print(`[CÉG] Új iroda nyitva ebben a városban: ${city}`);
                } else {
                    continue;
                }
            }

            // 2. Raktár megnyitása, ha még nincs
            if (!ns.corporation.hasWarehouse(divisionName, city)) {
                if (ns.corporation.getCorporation().funds >= warehouseCost) {
                    ns.corporation.purchaseWarehouse(divisionName, city);
                    ns.print(`[RAKTÁR] Új raktár vásárolva itt: ${city}`);
                } else {
                    continue;
                }
            }

            // --- ALKALMAZOTTAK BEÁLLÍTÁSA ---
            let office = ns.corporation.getOffice(divisionName, city);

            // Alkalmazottak felvétele a maximális irodaméretig
            while (office.numEmployees < office.size) {
                ns.corporation.hireEmployee(divisionName, city);
                office = ns.corporation.getOffice(divisionName, city);
            }

            // Munkakörök elosztása (Operations, Engineer, Business)
            let empCount = office.numEmployees;
            if (empCount >= 3) {
                let op = Math.floor(empCount / 3);
                let eng = Math.floor(empCount / 3);
                let bus = empCount - op - eng;

                // Először nullázzuk a beállításokat, hogy elkerüljük a létszám-túllépési hibát
                ns.corporation.setJobAssignment(divisionName, city, "Operations", 0);
                ns.corporation.setJobAssignment(divisionName, city, "Engineer", 0);
                ns.corporation.setJobAssignment(divisionName, city, "Business", 0);

                // Új eloszlás beállítása
                ns.corporation.setJobAssignment(divisionName, city, "Operations", op);
                ns.corporation.setJobAssignment(divisionName, city, "Engineer", eng);
                ns.corporation.setJobAssignment(divisionName, city, "Business", bus);
            }

            // --- TERMÉKEK ELADÁSA (MAX / MP) ---
            try {
                ns.corporation.sellMaterial(divisionName, city, "Plants", "MAX", "MP");
                ns.corporation.sellMaterial(divisionName, city, "Food", "MAX", "MP");
            } catch (e) {
                // Hibaelkapás ha még nem futott le a megfelelő tick
            }

            // --- RAKTÁRKAPACITÁS BŐVÍTÉSE ---
            if (ns.corporation.hasWarehouse(divisionName, city)) {
                let warehouse = ns.corporation.getWarehouse(divisionName, city);
                if (warehouse.sizeUsed / warehouse.size > 0.85) {
                    let upgradeCost = ns.corporation.getUpgradeWarehouseCost(divisionName, city);
                    if (ns.corporation.getCorporation().funds > upgradeCost * 2) {
                        ns.corporation.upgradeWarehouse(divisionName, city);
                        ns.print(`[RAKTÁR] Raktár bővítve itt: ${city}`);
                    }
                }
            }
        }
    }
}