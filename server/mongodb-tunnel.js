
import "dotenv/config";
import net from "node:net";

const PROXY_HOST = "172.31.102.29";
const PROXY_PORT = 3128;

const NODES = [
    {
        host: "ac-3wh1fq7-shard-00-00.9g5t0nr.mongodb.net",
        port: 27018
    },
    {
        host: "ac-3wh1fq7-shard-00-01.9g5t0nr.mongodb.net",
        port: 27019
    },
    {
        host: "ac-3wh1fq7-shard-00-02.9g5t0nr.mongodb.net",
        port: 27020
    }
];

const credentials = Buffer.from(
    `${process.env.PROXY_USERNAME}:${process.env.PROXY_PASSWORD}`
).toString("base64");

for (const node of NODES) {
    const server = net.createServer(client => {
        const proxy = net.connect(PROXY_PORT, PROXY_HOST, () => {
            proxy.write(
                `CONNECT ${node.host}:27017 HTTP/1.1\r\n` +
                `Host: ${node.host}:27017\r\n` +
                `Proxy-Authorization: Basic ${credentials}\r\n` +
                `Proxy-Connection: Keep-Alive\r\n\r\n`
            );
        });

        let connected = false;
        let buffer = Buffer.alloc(0);

        proxy.on("data", function handleResponse(data) {
            if (connected) {
                client.write(data);
                return;
            }

            buffer = Buffer.concat([buffer, data]);

            const end = buffer.indexOf("\r\n\r\n");
            if (end === -1) return;

            const header = buffer.subarray(0, end).toString();

            if (!header.includes(" 200 ")) {
                console.error("Tunnel rejected:", header.split("\r\n")[0]);
                client.destroy();
                proxy.destroy();
                return;
            }

            connected = true;
            proxy.removeListener("data", handleResponse);

            const remaining = buffer.subarray(end + 4);
            if (remaining.length) client.write(remaining);

            client.pipe(proxy);
            proxy.pipe(client);
        });

        proxy.on("error", error => {
            console.error("Proxy error:", error.message);
            client.destroy();
        });

        client.on("error", () => proxy.destroy());
        client.on("close", () => proxy.destroy());
    });

    server.listen(node.port, "127.0.0.1", () => {
        console.log(
            `Local tunnel: 127.0.0.1:${node.port} -> ${node.host}:27017`
        );
    });
}
