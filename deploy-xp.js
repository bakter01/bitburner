/** @param {NS} ns */
export async function main(ns) {
    ns.disableLog("ALL");
    ns.ui.openTail();
    ns.ui.resizeTail(500, 300);

    const workerScript = "payload-xp.js";
    const target = "joesguns";
    const reservedHomeRam = 64; // Ennyi GB RAM-ot hagyunk szabadon a home-on

    // 1. Létrehozzuk magát az XP farmoló mikroscriptet a home szerveren
    const scriptCode = `
/** @param {NS} ns */
export async function main(ns) {
    const target = ns.args[0] || "joesguns";
    while (true) {
        await ns.weaken(target);
    }
}`;
    ns.write(workerScript, scriptCode, "w");

    // 2. Szükséges a hálózat teljes feltérképezése (BFS / Rekurzív keresés)
    let servers = ["home"];
    for (let i = 0; i < servers.length; i++) {
        let current = servers[i];
        let neighbors = ns.scan(current);
        for (let next of neighbors) {
            if (!servers.includes(next)) {
                servers.push(next);
            }
        }
    }

    const scriptRam = ns.getScriptRam(workerScript);
    let totalThreads = 0;
    let deployedServers = 0;

    ns.print(`=== XP FARM TERÍTÉS INDÍTÁSA ===`);
    ns.print(`Célpont: ${target}`);
    ns.print(`Home tartalék: ${reservedHomeRam} GB`);
    ns.print(`-----------------------------------`);

    // 3. Végigmegyünk az összes megtalált szerveren
    for (const server of servers) {
        if (server.startsWith("hacknet-")) {
            continue;
        }

        // Ha nem a home és nincs root jogunk, megpróbáljuk feltörni
        if (server !== "home" && !ns.hasRootAccess(server)) {
            const serverInfo = ns.getServer(server);
            let portsNeeded = serverInfo.numOpenPortsRequired;
            let openPorts = 0;

            if (ns.fileExists("BruteSSH.exe", "home")) { ns.brutessh(server); openPorts++; }
            if (ns.fileExists("FTPCrack.exe", "home")) { ns.ftpcrack(server); openPorts++; }
            if (ns.fileExists("relaySMTP.exe", "home")) { ns.relaysmtp(server); openPorts++; }
            if (ns.fileExists("HTTPWorm.exe", "home")) { ns.httpworm(server); openPorts++; }
            if (ns.fileExists("SQLInject.exe", "home")) { ns.sqlinject(server); openPorts++; }

            if (openPorts >= portsNeeded) {
                ns.nuke(server);
            }
        }

        // Csak azokra a szerverekre terítünk, ahol van root jogunk
        if (ns.hasRootAccess(server)) {
            // Leállítjuk a korábban ezen a szerveren futó scripteket a tiszta RAM-ért
            ns.killall(server);

            // Másoljuk a mikroscriptet
            if (server !== "home") {
                await ns.scp(workerScript, server, "home");
            }

            // Kiszámoljuk az elérhető RAM-ot
            let maxRam = ns.getServerMaxRam(server);
            let freeRam = maxRam;

            // Ha a HOME-on vagyunk, levonjuk a fenntartott 64 GB-ot
            if (server === "home") {
                freeRam = Math.max(0, maxRam - reservedHomeRam);
            }

            let threads = Math.floor(freeRam / scriptRam);

            if (threads > 0) {
                let pid = ns.exec(workerScript, server, threads, target);
                if (pid > 0) {
                    totalThreads += threads;
                    deployedServers++;
                    ns.print(`[OK] ${server.padEnd(18)}: ${threads} szál indítva (${ns.format.ram(threads * scriptRam)})`);
                }
            } else {
                ns.print(`[SKIP] ${server.padEnd(16)}: Nincs elég szabad RAM (${ns.format.ram(freeRam)})`);
            }
        }
    }

    ns.print(`-----------------------------------`);
    ns.print(`=== ÖSSZESÍTÉS ===`);
    ns.print(`Kiszolgált szerverek: ${deployedServers} db`);
    ns.print(`Összes aktív szál:    ${ns.format.number(totalThreads, 0)} szál`);
    ns.print(`Becsült RAM használat: ${ns.format.ram(totalThreads * scriptRam)}`);
}