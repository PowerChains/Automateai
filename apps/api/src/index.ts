import express from 'express';
import { verifyAuth } from './middleware/auth';
import { ExampleAdapter } from '../../packages/adapters/src/adapters/exampleAdapter';
import { GooglePlacesAdapter } from '../../packages/adapters/src/adapters/googlePlacesAdapter';
import { GoogleOAuthAdapter } from '../../packages/adapters/src/adapters/googleOAuthAdapter';
import { FacebookAdapter } from '../../packages/adapters/src/adapters/facebookAdapter';
import { TwitterAdapter } from '../../packages/adapters/src/adapters/twitterAdapter';
import { LinkedInAdapter } from '../../packages/adapters/src/adapters/linkedinAdapter';
import { StripeAdapter } from '../../packages/adapters/src/adapters/stripeAdapter';

const exampleAdapter = new ExampleAdapter();
exampleAdapter.init();

const googleAdapter = new GooglePlacesAdapter();
googleAdapter.init({ apiKey: process.env.GOOGLE_PLACES_API_KEY });

const googleOAuthAdapter = new GoogleOAuthAdapter({
  clientId: process.env.GOOGLE_OAUTH_CLIENT_ID,
  clientSecret: process.env.GOOGLE_OAUTH_CLIENT_SECRET,
  redirectUri: process.env.GOOGLE_OAUTH_REDIRECT_URI,
});

const facebookAdapter = new FacebookAdapter();
facebookAdapter.init({ accessToken: process.env.FACEBOOK_ACCESS_TOKEN });

const twitterAdapter = new TwitterAdapter();
twitterAdapter.init({ bearerToken: process.env.TWITTER_BEARER_TOKEN });

const linkedinAdapter = new LinkedInAdapter();
linkedinAdapter.init({ accessToken: process.env.LINKEDIN_ACCESS_TOKEN });

const stripeAdapter = new StripeAdapter();
stripeAdapter.init({ apiKey: process.env.STRIPE_SECRET_KEY });

const app = express();
const port = process.env.PORT || 4000;

app.get('/', (req, res) => {
  res.json({ service: 'AutomateAi API', status: 'ok' });
});

app.get('/me', verifyAuth, (req, res) => {
  res.json({ uid: req.uid, token: req.token });
});

app.get('/integrations/example-leads', async (req, res) => {
  const result = await exampleAdapter.fetchLeads();
  if (!result.success) return res.status(500).json({ error: result.error });
  return res.json({ leads: result.data });
});

app.get('/integrations/google-places', async (req, res) => {
  const q = req.query.q || req.query.query;
  const apiKey = req.query.apiKey || process.env.GOOGLE_PLACES_API_KEY;
  if (apiKey && (!googleAdapter || !googleAdapter.apiKey)) {
    googleAdapter.init({ apiKey });
  }
  const result = await googleAdapter.fetchLeads({ query: q, limit: req.query.limit });
  if (!result.success) return res.status(500).json({ error: result.error });
  return res.json({ leads: result.data });
});

app.get('/integrations/google/oauth-url', (req, res) => {
  const url = googleOAuthAdapter.getAuthorizationUrl(req.query.state as string);
  res.json({ authorizationUrl: url });
});

app.get('/integrations/google/oauth-callback', async (req, res) => {
  const code = req.query.code as string;
  if (!code) return res.status(400).json({ error: 'Missing code parameter' });
  const tokens = await googleOAuthAdapter.exchangeCode(code);
  if (!tokens.success) return res.status(500).json({ error: tokens.error });
  return res.json(tokens);
});

app.get('/integrations/facebook', async (req, res) => {
  const accessToken = req.query.accessToken || process.env.FACEBOOK_ACCESS_TOKEN;
  if (accessToken) facebookAdapter.init({ accessToken });
  const result = await facebookAdapter.fetchLeads({ limit: req.query.limit });
  if (!result.success) return res.status(500).json({ error: result.error });
  return res.json({ leads: result.data });
});

app.get('/integrations/twitter', async (req, res) => {
  const bearerToken = req.query.bearerToken || process.env.TWITTER_BEARER_TOKEN;
  if (bearerToken) twitterAdapter.init({ bearerToken });
  const result = await twitterAdapter.fetchLeads({ query: req.query.q, limit: req.query.limit });
  if (!result.success) return res.status(500).json({ error: result.error });
  return res.json({ leads: result.data });
});

app.get('/integrations/linkedin', async (req, res) => {
  const accessToken = req.query.accessToken || process.env.LINKEDIN_ACCESS_TOKEN;
  if (accessToken) linkedinAdapter.init({ accessToken });
  const result = await linkedinAdapter.fetchLeads({ limit: req.query.limit });
  if (!result.success) return res.status(500).json({ error: result.error });
  return res.json({ leads: result.data });
});

app.get('/integrations/stripe', async (req, res) => {
  const apiKey = req.query.apiKey || process.env.STRIPE_SECRET_KEY;
  if (apiKey) stripeAdapter.init({ apiKey });
  const result = await stripeAdapter.fetchLeads({ limit: req.query.limit });
  if (!result.success) return res.status(500).json({ error: result.error });
  return res.json({ leads: result.data });
});

app.listen(port, () => {
  console.log(`API running on port ${port}`);
});
