/** @param {NS} ns */
export async function main(ns) {
    ns.disableLog("ALL");
    
    ns.ui.resizeTail(550, 320); 

    const hackScript = "BasicHack.js";
    const homeReserveRam = 256; 

    if (!ns.fileExists(hackScript, "home")) {
        ns.print(`[HIBA] A ${hackScript} nem található a 'home' szerveren!`);
        return;
    }

    const scriptRam = ns.getScriptRam(hackScript);

    // --- 1. PARAMÉTER KEZELÉS ÉS KORLÁTOZÁS ---
    let modeParam = ns.args[0] !== undefined ? parseInt(ns.args[0]) : 0;
    
    if (modeParam < -20) modeParam = -20;
    if (modeParam > 20) modeParam = 20;

    // --- 2. TELJES HÁLÓZAT FELTÉRKÉPEZÉSE (BFS) ---
    let queue = ["home"];
    let visited = new Set(["home"]);
    let allServers = [];

    while (queue.length > 0) {
        let current = queue.shift();
        allServers.push(current);

        let neighbors = ns.scan(current);
        for (let neighbor of neighbors) {
            if (!visited.has(neighbor)) {
                visited.add(neighbor);
                queue.push(neighbor);
            }
        }
    }

    // --- 3. HACKELHETŐ CÉLPONTOK LISTÁZÁSA ---
    let myHackLevel = ns.getHackingLevel();
    
    let hackableTargets = allServers.filter(s => {
        return s !== "home" && 
               !s.startsWith("pserv-") && 
               !s.startsWith("hacknet-") &&   // Kiszűrve a célpontok közül
               ns.getServerRequiredHackingLevel(s) <= myHackLevel &&
               ns.getServerMaxMoney(s) > 0;
    });

    let selectedTargets = [];

    if (modeParam === 0 || hackableTargets.length === 0) {
        selectedTargets = [...hackableTargets];
        ns.print(`Mód: MINDEN SZERVER TÖRÉSE (Összesen: ${selectedTargets.length} szerver)`);
    } 
    else if (modeParam < 0) {
        let count = Math.abs(modeParam);
        hackableTargets.sort((a, b) => ns.getServerRequiredHackingLevel(a) - ns.getServerRequiredHackingLevel(b));
        selectedTargets = hackableTargets.slice(0, count);
        ns.print(`Mód: LEG-KÖNNYEBB ${selectedTargets.length} SZERVER (XP-re optimalizálva)`);
    } 
    else {
        let count = modeParam;
        hackableTargets.sort((a, b) => ns.getServerRequiredHackingLevel(b) - ns.getServerRequiredHackingLevel(a));
        selectedTargets = hackableTargets.slice(0, count);
        ns.print(`Mód: LEG-NEHEZEBB ${selectedTargets.length} SZERVER (Profitra optimalizálva)`);
    }

    if (selectedTargets.length === 0) {
        selectedTargets = ["n00dles"];
        ns.print("Biztonsági mentés: Nincs elérhető célpont, n00dles kiválasztva.");
    }

    ns.print(`Célpontok listája: [${selectedTargets.join(", ")}]`);
    ns.print("--------------------------------------------------");

    // --- 4. SZERVEREK MEGNYITÁSA ÉS A SZÁLAK INDÍTÁSA ---
    let targetIndex = 0; 

    for (let server of allServers) {
        // ITT A LÉNYEG: Ha Hacknet szerver, azonnal átugorjuk, így a brutessh sem fut le rajta soha!
        if (server.startsWith("hacknet-")) {
            continue;
        }

        // Portok nyitása
        let openPorts = 0;
        if (ns.fileExists("BruteSSH.exe", "home")) { ns.brutessh(server); openPorts++; }
        if (ns.fileExists("FTPCrack.exe", "home")) { ns.ftpcrack(server); openPorts++; }
        if (ns.fileExists("relaySMTP.exe", "home")) { ns.relaysmtp(server); openPorts++; }
        if (ns.fileExists("HTTPWorm.exe", "home")) { ns.httpworm(server); openPorts++; }
        if (ns.fileExists("SQLInject.exe", "home")) { ns.sqlinject(server); openPorts++; }

        // Root hozzáférés ellenőrzése / megszerzése
        if (!ns.hasRootAccess(server)) {
            let requiredPorts = ns.getServerNumPortsRequired(server);
            if (openPorts >= requiredPorts) {
                ns.nuke(server);
                ns.print(`[NUKE] Új gép feltörve: ${server}`);
            } else {
                continue; 
            }
        }

        // Script másolása
        if (server !== "home") {
            await ns.scp(hackScript, server, "home");
        }

        // Szabad RAM számítása a gépen
        let maxRam = ns.getServer(server).maxRam;
        let usedRam = ns.getServer(server).ramUsed;
        
        let runningScriptInfo = ns.getRunningScript(hackScript, server);
        if (runningScriptInfo) {
            usedRam -= runningScriptInfo.ramUsage;
        }

        let availableRam = maxRam - usedRam;

        if (server === "home") {
            availableRam = maxRam - usedRam - homeReserveRam;
        }

        if (availableRam <= 0) {
            continue;
        }

        let threads = Math.floor(availableRam / scriptRam);

        if (threads > 0) {
            if (runningScriptInfo) {
                ns.scriptKill(hackScript, server);
                await ns.sleep(20); 
            }

            let target = selectedTargets[targetIndex % selectedTargets.length];
            targetIndex++;

            ns.exec(hackScript, server, threads, target);
            ns.print(`[FUT] ${server.padEnd(18)} -> ${threads.toString().padStart(4)} szál | Célpont: ${target}`);
        }
    }

    ns.print("--------------------------------------------------");
    ns.print("[KÉSZ] A hálózat koordinálása befejeződött!");
}