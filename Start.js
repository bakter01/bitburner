/** @param {NS} ns */
export async function main(ns) {
    ns.disableLog("ALL");
    const host = ns.args[0] || "home";

    // Külön választjuk a script nevét és a hozzá tartozó argumentumokat
    const tasks = [
        { script: "HUD.js", args: [] },
        { script: "gang-manager.js", args: [0] },
        { script: "sleeve-main.js", args: [] },
        { script: "RepeatCrawler.js", args: [-1] } ,
        { script: "hacknet-auto.js", args: [0] },
        { script: "hacknet-money.js", args: [0] } ,
        { script: "BuyHelper.js", args: [] } 
    ];

    for (let task of tasks) {
        const script = task.script;
        const args = task.args;

        if (ns.scriptRunning(script, host)) {
            ns.print(`${script} already running on ${host}`);
            continue;
        }

        if (!ns.fileExists(script, host)) {
            ns.print(`Script not found on ${host}: ${script}`);
            continue;
        }

        // Az ns.exec 4. paramétere várja az argumentumokat tömbként
        const pid = ns.exec(script, host, 1, ...args);
        if (pid > 0) ns.print(`Started ${script} with args [${args}] (pid ${pid}) on ${host}`);
        else ns.print(`Failed to start ${script} on ${host}`);
    }
}