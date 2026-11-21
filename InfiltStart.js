/** @param {NS} ns */
export async function main(ns) {
    const target = ns.args[0];

    if (!target) {
        ns.tprint("[HIBA] Add meg a cég nevét! Példa: run InfiltStart.js \"ECorp\"");
        return;
    }

    // 1. AutoInfiltrate.js elindítása és megvárása
    ns.tprint("Előkészítés: AutoInfiltrate.js indítása...");
    const pid = ns.run("AutoInfiltrate.js", 1, target);

    if (pid !== 0) {
        while (ns.isRunning(pid)) {
            await ns.sleep(200);
        }
    } else {
        ns.tprint("[!] AutoInfiltrate.js nem indítható el vagy hiányzik, folytatás anélkül...");
    }

    // 2. Helyszín adatainak lekérése a város meghatározásához
    const infInfo = ns.infiltration.getInfiltration(target);
    if (!infInfo) {
        ns.tprint(`[HIBA] Nem található infiltration adat erre: ${target}`);
        return;
    }

    const city = infInfo.location ? infInfo.location.city : null;

    // 3. Utazás a megfelelő városba
    if (city) {
        ns.tprint(`Utazás ${city} városába...`);
        ns.singularity.travelToCity(city);
    }

    // 4. Navigálás az épülethez
    ns.tprint(`Navigálás a helyszínre: ${target}...`);
    const reached = ns.singularity.goToLocation(target);

    if (reached) {
        ns.tprint(`[SIKER] A helyszínen vagy (${target})! Kattints az 'Infiltrate Company' gombra.`);
    } else {
        ns.tprint(`[!] Nem sikerült automatikusan a helyszínre lépni: ${target}`);
    }
}