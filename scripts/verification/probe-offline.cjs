const net = process.getBuiltinModule("node:net");
const original = net.Socket.prototype.connect;
net.Socket.prototype.connect = function(...args) {
 const arg = Array.isArray(args[0]) ? args[0][0] : args[0];
 const host = typeof arg === "object" ? arg.host : typeof args[1] === "string" ? args[1] : undefined;
 if (host && !["127.0.0.1","localhost","::1","::ffff:127.0.0.1"].includes(host)) throw new Error("External network blocked by the local test harness");
 return original.apply(this,args);
};
