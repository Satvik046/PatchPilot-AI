
import dns from "node:dns/promises";

const domain = "emergent.9g5t0nr.mongodb.net";

try {
    const records = await dns.resolveSrv(`_mongodb._tcp.${domain}`);

    console.log("SRV records:");

    for (const record of records) {
        console.log(`${record.name}:${record.port}`);
    }

    const txt = await dns.resolveTxt(domain);

    console.log("TXT records retrieved:", txt.length);
} catch (error) {
    console.log("DNS lookup failed:", error.code);
    console.log(error.message);
}
