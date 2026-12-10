
import "dotenv/config";
import net from "node:net";

const LOCAL_HOST = "127.0.0.1";
const LOCAL_PORT = 1080;

const PROXY_HOST = "172.31.102.29";
const PROXY_PORT = 3128;

const username = process.env.PROXY_USERNAME;
const password = process.env.PROXY_PASSWORD;

if (!username || !password) {
    throw new Error("Proxy credentials are missing.");
}

const auth = Buffer.from(`${username}:${password}`).toString("base64");

const server = net.createServer(client => {
    let upstream;
    let buffer = Buffer.alloc(0);
    let connected = false;

    const fail = error => {
        console.error("Bridge error:", error);
        client.destroy();
        upstream?.destroy();
    };

    client.on("error", () => upstream?.destroy());

    client.on("data", function onSocksData(data) {
        buffer = Buffer.concat([buffer, data]);

        if (buffer.length < 2) return;

        if (buffer[0] !== 5) {
            fail("Invalid SOCKS version");
            return;
        }

        const methodsLength = buffer[1];

        if (buffer.length < 2 + methodsLength) return;

        client.write(Buffer.from([5, 0]));

        buffer = buffer.subarray(2 + methodsLength);

        client.removeListener("data", onSocksData);
        client.on("data", onExtraData);

        processRequest();
    });

    function onExtraData(data) {
    if (!connected) {
        buffer = Buffer.concat([buffer, data]);
        processRequest();
    }
}

    function processRequest() {
        if (buffer.length < 5) return;

        const version = buffer[0];
        const command = buffer[1];
        const addressType = buffer[3];

        if (version !== 5 || command !== 1) {
            fail("Unsupported SOCKS request");
            return;
        }

        let host;
        let offset;

        if (addressType === 3) {
            const length = buffer[4];

            if (buffer.length < 5 + length + 2) return;

            host = buffer.subarray(5, 5 + length).toString();
            offset = 5 + length;
        } else if (addressType === 1) {
            if (buffer.length < 10) return;

            host = [...buffer.subarray(4, 8)].join(".");
            offset = 8;
        } else {
            fail("Unsupported address type");
            return;
        }

        const port = buffer.readUInt16BE(offset);
        buffer = buffer.subarray(offset + 2);

        console.log(`SOCKS request: ${host}:${port}`);

        client.pause();

        upstream = net.connect(PROXY_PORT, PROXY_HOST, () => {
            const request =
                `CONNECT ${host}:${port} HTTP/1.1\r\n` +
                `Host: ${host}:${port}\r\n` +
                `Proxy-Authorization: Basic ${auth}\r\n` +
                `Proxy-Connection: Keep-Alive\r\n\r\n`;

            upstream.write(request);
        });

        let response = Buffer.alloc(0);

        const onProxyData = data => {
            response = Buffer.concat([response, data]);

            const end = response.indexOf("\r\n\r\n");

            if (end === -1) return;

            upstream.removeListener("data", onProxyData);

            const header = response.subarray(0, end).toString();
            const remaining = response.subarray(end + 4);

            console.log("HTTP proxy:", header.split("\r\n")[0]);

            if (!/^HTTP\/1\.[01] 200\b/.test(header)) {
                fail("HTTP CONNECT rejected");
                return;
            }

            connected = true;

            client.write(Buffer.from([
                5, 0, 0, 1, 0, 0, 0, 0, 0, 0
            ]));

            if (remaining.length) {
                client.write(remaining);
            }

            client.removeListener("data", onExtraData);

            client.pipe(upstream);
            upstream.pipe(client);

            client.resume();
        };

        upstream.on("data", onProxyData);
        upstream.on("error", error => fail(error.message));
    }
});

server.listen(LOCAL_PORT, LOCAL_HOST, () => {
    console.log(`SOCKS5 bridge listening on ${LOCAL_HOST}:${LOCAL_PORT}`);
});
