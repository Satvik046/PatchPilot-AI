
import { SocksClient } from "socks";

const options = {
    proxy: {
        host: "127.0.0.1",
        port: 1080,
        type: 5
    },
    command: "connect",
    destination: {
        host: "ac-3wh1fq7-shard-00-00.9g5t0nr.mongodb.net",
        port: 27017
    },
    timeout: 15000
};

try {
    const result = await SocksClient.createConnection(options);

    console.log("SOCKS5 connection successful!");
    console.log("Connected to MongoDB Atlas through the proxy.");

    result.socket.destroy();
} catch (error) {
    console.error("SOCKS5 connection failed:", error.message);
}
