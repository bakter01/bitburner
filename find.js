/** @param {NS} ns */
export async function main(ns) {
    // Ellenőrizzük, hogy kaptunk-e paramétert
    if (ns.args.length === 0) {
        ns.tprint("ERROR: Kérlek adj meg egy szervernevet! Példa: run find.js iron-gym");
        return;
    }

    const target = ns.args[0];
    
    // Ha a saját gépünket keressük
    if (target.toLowerCase() === "home") {
        ns.tprint("INFO: Már a 'home' szerveren vagy.");
        return;
    }

    // BFS keresés előkészítése
    let queue = ["home"];
    let visited = new Set(["home"]);
    let pathToParent = {}; // Tárolja, hogy melyik szerverre honnan jutottunk el

    let found = false;

    while (queue.length > 0) {
        let current = queue.shift();

        if (current === target) {
            found = true;
            break;
        }

        let neighbors = ns.scan(current);
        for (let neighbor of neighbors) {
            if (!visited.has(neighbor)) {
                visited.add(neighbor);
                pathToParent[neighbor] = current; // Megjegyezzük a szülőt
                queue.push(neighbor);
            }
        }
    }

    // Ha nem találtuk meg a szervert a hálózaton
    if (!found) {
        ns.tprint(`ERROR: A(z) '${target}' nevű szerver nem található a hálózatban!`);
        return;
    }

    // Útvonal visszafejtése a céltól a home-ig
    let route = [];
    let curr = target;
    while (curr !== "home") {
        route.push(curr);
        curr = pathToParent[curr];
    }
    route.reverse(); // Megfordítjuk, hogy home -> cél irányba legyen

    // Összeállítjuk az egybefüggő, terminálba másolható parancsot
    let connectCommand = "home; " + route.map(s => `connect ${s}`).join("; ");

    // Megjelenítés a terminálon (tprint)
    ns.tprint("\n=== UTALÁSI ÚTVONAL MEGTALÁLVA ===");
    ns.tprint(`Célpont: ${target}`);
    ns.tprint(`Ugrások száma: ${route.length}`);
    ns.tprint(`Útvonal: home -> ${route.join(" -> ")}`);
    ns.tprint("------------------------------------------------");
    ns.tprint("Másolható parancs:");
    ns.tprint(connectCommand);
    ns.tprint("================================================");
}