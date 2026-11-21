/** @param {NS} ns */
export async function main(ns) {
    ns.disableLog("ALL");

    // Ha van paraméter (pl. run backdoor_helper.js n00dles), azt használja.
    // Ha nincs paraméter, a sztori szerverek listáját tölti be.
    const targetArg = ns.args[0];

    const storyServers = [
        "CSEC",           // CyberSec frakció
        "avmnite-02h",     // NiteSec frakció
        "I.I.I.I",         // The Black Hand frakció
        "run4theh111z",     // BitRunners frakció
        "fulcrumassets",   // Fulcrum Secret Technologies
        "w0r1d_d43m0n"     // BitNode befejezés / Haladás
    ];

    const targets = targetArg ? [String(targetArg)] : storyServers;

    const portOpeners = [
        { name: "BruteSSH.exe", fn: ns.brutessh },
        { name: "FTPCrack.exe", fn: ns.ftpcrack },
        { name: "relaySMTP.exe", fn: ns.relaysmtp },
        { name: "HTTPWorm.exe", fn: ns.httpworm },
        { name: "SQLInject.exe", fn: ns.sqlinject }
    ];

    function tryNuke(host) {
        if (ns.hasRootAccess(host)) return true;

        let openPorts = 0;
        for (const tool of portOpeners) {
            if (ns.fileExists(tool.name, "home")) {
                tool.fn(host);
                openPorts++;
            }
        }

        if (openPorts >= ns.getServerNumPortsRequired(host)) {
            ns.nuke(host);
            return true;
        }
        return false;
    }

    // BFS útkeresés konkrét célponthoz
    function findPath(target) {
        const visited = new Set(["home"]);
        const queue = [{ host: "home", path: ["home"] }];

        while (queue.length > 0) {
            const { host, path } = queue.shift();

            if (host === target) return path;

            for (const neighbor of ns.scan(host)) {
                if (!visited.has(neighbor)) {
                    visited.add(neighbor);
                    queue.push({
                        host: neighbor,
                        path: [...path, neighbor]
                    });
                }
            }
        }
        return null;
    }

    const playerHacking = ns.getHackingLevel();
    let backdoorsInstalled = 0;

    for (const host of targets) {
        if (!ns.serverExists(host)) {
            ns.tprint(`[HIBA] A megadott szerver nem létezik: ${host}`);
            continue;
        }

        const server = ns.getServer(host);

        if (server.backdoorInstalled) {
            ns.tprint(`[SKIP] ${host}: Már van rajta backdoor.`);
            continue;
        }

        if (server.requiredHackingSkill > playerHacking) {
            ns.tprint(`[SKIP] ${host}: Kevés a hacking szint (${playerHacking}/${server.requiredHackingSkill}).`);
            continue;
        }

        if (!tryNuke(host)) {
            ns.tprint(`[SKIP] ${host}: Nem nyitható meg elég port.`);
            continue;
        }

        const path = findPath(host);
        if (!path) {
            ns.tprint(`[HIBA] ${host}: Útvonal nem található.`);
            continue;
        }

        ns.tprint(`[+] Backdoor telepítése: ${host}`);

        for (const step of path) {
            ns.singularity.connect(step);
        }

        await ns.singularity.installBackdoor();
        backdoorsInstalled++;

        ns.singularity.connect("home");
    }

    ns.tprint(`[!] Kész. Telepített backdoor-ok száma: ${backdoorsInstalled}`);
}