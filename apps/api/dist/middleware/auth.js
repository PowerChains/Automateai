"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyAuth = verifyAuth;
const firebase_1 = require("../firebase");
async function verifyAuth(req, res, next) {
    const header = req.header('Authorization') || '';
    const match = header.match(/^Bearer (.+)$/);
    if (!match)
        return res.status(401).json({ error: 'Missing token' });
    const idToken = match[1];
    try {
        const decoded = await firebase_1.auth.verifyIdToken(idToken);
        req.uid = decoded.uid;
        req.token = decoded;
        return next();
    }
    catch (err) {
        return res.status(401).json({ error: 'Invalid token' });
    }
}
