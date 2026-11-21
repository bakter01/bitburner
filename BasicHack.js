/** @param {NS} ns */
export async function main(ns) {
    // Kiolvassuk az első paramétert (ns.args[0]). 
    // Ha nem adtál meg semmit indításkor, akkor alapértelmezetten "n00dles" lesz a célpont.
    const target = ns.args[0] || "n00dles"; 

    while (true) {
        if (ns.getServerSecurityLevel(target) > ns.getServerMinSecurityLevel(target) + 5) {
            await ns.weaken(target);
        } else if (ns.getServerMoneyAvailable(target) < ns.getServerMaxMoney(target) * 0.75) {
            await ns.grow(target);
        } else {
            await ns.hack(target);
        }
    }
}