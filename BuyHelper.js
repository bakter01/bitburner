/** @param {NS} ns */
export async function main(ns) {
  /**
    buy BruteSSH.exe;
    buy DeepscanV1.exe;
    buy ServerProfiler.exe;
    buy AutoLink.exe;
    buy FTPCrack.exe;
    buy relaySMTP.exe;
    buy DeepscanV2.exe;
    buy HTTPWorm.exe;
    buy DarkscapeNavigator.exe;
    buy SQLInject.exe;
    buy Formulas.exe;
   */

  /** @param {NS} ns */
    ns.disableLog("ALL");
    ns.ui.openTail();
    ns.ui.resizeTail(450, 300);

    const programs = [
        "BruteSSH.exe",
        "FTPCrack.exe",
        "relaySMTP.exe",
        "HTTPWorm.exe",
        "SQLInject.exe",
        "ServerProfiler.exe",
        "DeepscanV1.exe",
        "DeepscanV2.exe",
        "AutoLink.exe",
        "Formulas.exe"
    ];

    while (true) {
        ns.clearLog();
        ns.print("=== AUTOMA PROGRAM VÁSÁRLÓ ===");

        const player = ns.getPlayer();

        // 1. Tor Router ellenőrzése és megvétele
        if (!player.tor) {
            const torCost = 200000; // $200k
            if (ns.getServerMoneyAvailable("home") >= torCost) {
                if (ns.singularity.purchaseTor()) {
                    ns.print("[SIKER] Tor Router megvásárolva!");
                }
            } else {
                ns.print(`[VÁRAKOZÁS] Tor Router ára: $${ns.format.number(torCost, 2)}`);
                ns.print(`Hiányzik: $${ns.format.number(torCost - ns.getServerMoneyAvailable("home"), 2)}`);
                await ns.sleep(3000);
                continue;
            }
        }

        // 2. Még hiányzó programok gyűjtése árakkal együtt
        let buyable = [];

        for (const prog of programs) {
            if (!ns.fileExists(prog, "home")) {
                const cost = ns.singularity.getDarkwebProgramCost(prog);
                if (cost > 0) {
                    buyable.push({ name: prog, cost: cost });
                }
            }
        }

        // Ha mindent megvettünk, leáll a script
        if (buyable.length === 0) {
            ns.print("----------------------------------");
            ns.print("[KÉSZ] Minden szoftver megvásárolva!");
            return;
        }

        // 3. Rendezés ÁR SZERINT NÖVEKVŐ sorrendbe (legolcsóbb előre)
        buyable.sort((a, b) => a.cost - b.cost);

        const currentMoney = ns.getServerMoneyAvailable("home");
        const nextTarget = buyable[0];

        ns.print(`Megvásárolandó programok (${buyable.length} db):`);
        for (const p of buyable) {
            ns.print(` - ${p.name.padEnd(20)}: $${ns.format.number(p.cost, 2)}`);
        }
        ns.print("----------------------------------");

        // 4. Vásárlási kísérlet a legolcsóbbra
        if (currentMoney >= nextTarget.cost) {
            const success = ns.singularity.purchaseProgram(nextTarget.name);
            if (success) {
                ns.print(`[SIKER] Megvéve: ${nextTarget.name}`);
            }
        } else {
            const missing = nextTarget.cost - currentMoney;
            ns.print(`[VÁRAKOZÁS] Következő: ${nextTarget.name}`);
            ns.print(`Szükséges: $${ns.format.number(nextTarget.cost, 2)} | Hiányzik: $${ns.format.number(missing, 2)}`);
        }

        await ns.sleep(3000);
    }
}