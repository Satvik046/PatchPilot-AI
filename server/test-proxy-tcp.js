
import "dotenv/config";
import net from "node:net";

const proxyHost = "172.31.102.29";
const proxyPort = 3128;

const hosts = [
    "ac-3wh1fq7-shard-00-00.9g5t0nr.mongodb.net",
    "ac-3wh1fq7-shard-00-01.9g5t0nr.mongodb.net",
    "ac-3wh1fq7-shard-00-02.9g5t0nr.mongodb.net"
];

const auth = Buffer.from(
    `${process.env.PROXY_USERNAME}:${process.env.PROXY_PASSWORD}`
).toString("base64");

const testHost = host => new Promise(resolve => {
    const socket = net.connect(proxyPort, proxyHost, () => {
        socket.write(
            `CONNECT ${host}:27017 HTTP/1.1\r\n` +
            `Host: ${host}:27017\r\n` +
            `Proxy-Authorization: Basic ${auth}\r\n` +
            `Proxy-Connection: Keep-Alive\r\n\r\n`
        );
    });

    socket.once("data", data => {
        const response = data.toString().split("\r\n")[0];
        console.log(host, "=>", response);
        socket.destroy();
        resolve();
    });

    socket.on("error", error => {
        console.log(host, "=>", error.message);
        resolve();
    });

    setTimeout(() => {
        console.log(host, "=> TIMEOUT");
        socket.destroy();
        resolve();
    }, 10000).unref();
});

for (const host of hosts) {
    await testHost(host);
}
