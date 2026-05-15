"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const auth_1 = require("./middleware/auth");
const exampleAdapter_1 = require("../../packages/adapters/src/adapters/exampleAdapter");
const googlePlacesAdapter_1 = require("../../packages/adapters/src/adapters/googlePlacesAdapter");
const googleOAuthAdapter_1 = require("../../packages/adapters/src/adapters/googleOAuthAdapter");
const exampleAdapter = new exampleAdapter_1.ExampleAdapter();
exampleAdapter.init();
const googleAdapter = new googlePlacesAdapter_1.GooglePlacesAdapter();
// allow API key override via env or adapter init config
googleAdapter.init({ apiKey: process.env.GOOGLE_PLACES_API_KEY });
const googleOAuthAdapter = new googleOAuthAdapter_1.GoogleOAuthAdapter({
    clientId: process.env.GOOGLE_OAUTH_CLIENT_ID,
    clientSecret: process.env.GOOGLE_OAUTH_CLIENT_SECRET,
    redirectUri: process.env.GOOGLE_OAUTH_REDIRECT_URI,
});
const app = (0, express_1.default)();
const port = process.env.PORT || 4000;
app.get('/', (req, res) => {
    res.json({ service: 'AutomateAi API', status: 'ok' });
});
app.get('/me', auth_1.verifyAuth, (req, res) => {
    res.json({ uid: req.uid, token: req.token });
});
app.get('/integrations/example-leads', async (req, res) => {
    const result = await exampleAdapter.fetchLeads();
    if (!result.success)
        return res.status(500).json({ error: result.error });
    return res.json({ leads: result.data });
});
app.get('/integrations/google-places', async (req, res) => {
    const q = req.query.q || req.query.query;
    const apiKey = req.query.apiKey || process.env.GOOGLE_PLACES_API_KEY;
    if (apiKey && (!googleAdapter || !googleAdapter.apiKey)) {
        googleAdapter.init({ apiKey });
    }
    const result = await googleAdapter.fetchLeads({ query: q, limit: req.query.limit });
    if (!result.success)
        return res.status(500).json({ error: result.error });
    return res.json({ leads: result.data });
});
app.get('/integrations/google/oauth-url', (req, res) => {
    const url = googleOAuthAdapter.getAuthorizationUrl(req.query.state);
    res.json({ authorizationUrl: url });
});
app.get('/integrations/google/oauth-callback', async (req, res) => {
    const code = req.query.code;
    if (!code)
        return res.status(400).json({ error: 'Missing code parameter' });
    const tokens = await googleOAuthAdapter.exchangeCode(code);
    if (!tokens.success)
        return res.status(500).json({ error: tokens.error });
    return res.json(tokens);
});
app.listen(port, () => {
    console.log(`API running on port ${port}`);
});
