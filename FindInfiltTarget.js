/** @param {NS} ns */
export async function main(ns) {
    ns.disableLog("ALL");
    ns.ui.openTail();
    ns.ui.resizeTail(700, 450);

    ns.clearLog();
    const MAX_DIFF = 3.5; // Your current maximum manageable difficulty
    ns.print(`=== INFILTRATION TARGETS (Diff <= ${MAX_DIFF}) ===\n`);

    const locations = ns.infiltration.getPossibleLocations();
    let validTargets = [];

    for (const loc of locations) {
        let infInfo = null;

        try {
            infInfo = ns.infiltration.getInfiltration(loc.name);
        } catch (e) {
            continue;
        }

        if (!infInfo) continue;

        const difficulty = infInfo.difficulty || 1;
        const clearance = infInfo.maxClearanceLevel || infInfo.clearanceLevel || 1;

        // Filter only targets you can currently beat
        if (difficulty <= MAX_DIFF) {
            validTargets.push({
                name: loc.name,
                city: loc.city,
                difficulty: difficulty,
                clearance: clearance,
                // Rough estimation metric: lower clearance & diff = faster clear
                efficiencyScore: (clearance / difficulty).toFixed(2)
            });
        }
    }

    if (validTargets.length === 0) {
        ns.print(`[!] No targets found under Difficulty ${MAX_DIFF}. Train combat stats!`);
        return;
    }

    // Sort by easiest difficulty first
    validTargets.sort((a, b) => a.difficulty - b.difficulty);

    ns.print(` ${"TARGET NAME".padEnd(24)} | ${"CITY".padEnd(12)} | ${"DIFFICULTY"} | ${"FLOORS"}`);
    ns.print("-".repeat(65));

    for (let i = 0; i < validTargets.length; i++) {
        const t = validTargets[i];
        const prefix = (i === 0) ? "-> [EASIEST] " : "   ";
        ns.print(`${prefix}${t.name.padEnd(20)} | ${t.city.padEnd(12)} | Diff: ${t.difficulty.toFixed(2).padEnd(5)} | ${t.clearance} floors`);
    }

    ns.print("-".repeat(65));
    const top = validTargets[0];
    ns.print(`\nRecommended Easy Target: ${top.name} in ${top.city}`);
}