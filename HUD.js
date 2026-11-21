/** @param {NS} ns */
export async function main(ns) {
    ns.disableLog("ALL");

    // Open and configure the tail window (UI v3+)
    let HUDWidth = 280;
    let HUDHeight = 180;
    let XOffSet = 15;
    let YOffSet = 125;

    ns.ui.openTail();
    ns.ui.moveTail(1920 - HUDWidth - XOffSet, 1080 - HUDHeight - YOffSet);
    ns.ui.resizeTail(HUDWidth, HUDHeight);

    let player = ns.getPlayer();
    if (!player) return;

    let prevMoney = Number(player.money) || 0;
    let prevHackExp = (player.exp && player.exp.hacking) ? player.exp.hacking : 0;

    // 60 mp-es gördülő ablak a sima értékekhez
    const windowSize = 60;
    let moneyHistory = [];
    let xpHistory = [];

    while (true) {
        ns.clearLog();

        try {
            player = ns.getPlayer();
            const currMoney = Number(player.money) || 0;
            const currHackExp = (player.exp && player.exp.hacking) ? player.exp.hacking : 0;

            let deltaMoney = currMoney - prevMoney;
            let deltaXp = currHackExp - prevHackExp;

            // Vásárlások / pénzköltés esetén nem számolunk negatív bevételeket
            if (deltaMoney < 0) {
                deltaMoney = 0;
            }
            if (deltaXp < 0) {
                deltaXp = 0;
            }

            moneyHistory.push(deltaMoney);
            xpHistory.push(deltaXp);

            // Megtartjuk az utolsó 60 mp méréseit
            if (moneyHistory.length > windowSize) moneyHistory.shift();
            if (xpHistory.length > windowSize) xpHistory.shift();

            // Elmúlt N másodperc összes bevétele osztva a minták számával
            const totalMoneyInWindow = moneyHistory.reduce((a, b) => a + b, 0);
            const totalXpInWindow = xpHistory.reduce((a, b) => a + b, 0);

            const smoothedMoney = totalMoneyInWindow / moneyHistory.length;
            const smoothedXp = totalXpInWindow / xpHistory.length;

            prevMoney = currMoney;
            prevHackExp = currHackExp;

            const karma = ns.heart.break();
            const kills = player.numPeopleKilled || 0;
            const share = ns.getSharePower();

            ns.print("=== SCRIPT STATISTICS ===");
            ns.print(` Money/s (60s):  $${ns.format.number(smoothedMoney, 2)}/s`);
            ns.print(` Hack XP/s (60s): ${ns.format.number(smoothedXp, 2)}/s`);
            ns.print(` Karma:          ${ns.format.number(karma, 2)}`);
            ns.print(` Kills:          ${kills}`);
            ns.print(` Share Power:    x${ns.format.number(share, 2)}`);
        } catch (err) {
            ns.print(`ERROR: ${err.message || err}`);
        }

        await ns.sleep(1000);
    }
}