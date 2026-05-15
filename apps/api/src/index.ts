import express from 'express';
import { verifyAuth } from './middleware/auth';
import { registerAdapter, getAdapter, listAdapters } from '../../packages/adapters/src';
import { ExampleAdapter } from '../../packages/adapters/src/adapters/exampleAdapter';
import { GooglePlacesAdapter } from '../../packages/adapters/src/adapters/googlePlacesAdapter';
import { GoogleOAuthAdapter } from '../../packages/adapters/src/adapters/googleOAuthAdapter';
import { FacebookAdapter } from '../../packages/adapters/src/adapters/facebookAdapter';
import { TwitterAdapter } from '../../packages/adapters/src/adapters/twitterAdapter';
import { LinkedInAdapter } from '../../packages/adapters/src/adapters/linkedinAdapter';
import { StripeAdapter } from '../../packages/adapters/src/adapters/stripeAdapter';
import { InstagramAdapter } from '../../packages/adapters/src/adapters/instagramAdapter';
import { YouTubeAdapter } from '../../packages/adapters/src/adapters/youtubeAdapter';
import { SendGridAdapter } from '../../packages/adapters/src/adapters/sendgridAdapter';
import { SlackAdapter } from '../../packages/adapters/src/adapters/slackAdapter';
import { GitHubAdapter } from '../../packages/adapters/src/adapters/githubAdapter';
import { HubSpotAdapter } from '../../packages/adapters/src/adapters/hubspotAdapter';
import { MailchimpAdapter } from '../../packages/adapters/src/adapters/mailchimpAdapter';

const exampleAdapter = new ExampleAdapter();
const googleAdapter = new GooglePlacesAdapter();
const googleOAuthAdapter = new GoogleOAuthAdapter({
  clientId: process.env.GOOGLE_OAUTH_CLIENT_ID,
  clientSecret: process.env.GOOGLE_OAUTH_CLIENT_SECRET,
  redirectUri: process.env.GOOGLE_OAUTH_REDIRECT_URI,
});
const facebookAdapter = new FacebookAdapter();
const twitterAdapter = new TwitterAdapter();
const linkedinAdapter = new LinkedInAdapter();
const stripeAdapter = new StripeAdapter();
const instagramAdapter = new InstagramAdapter();
const youtubeAdapter = new YouTubeAdapter();
const sendgridAdapter = new SendGridAdapter();
const slackAdapter = new SlackAdapter();
const githubAdapter = new GitHubAdapter();
const hubspotAdapter = new HubSpotAdapter();
const mailchimpAdapter = new MailchimpAdapter();

exampleAdapter.init();
googleAdapter.init({ apiKey: process.env.GOOGLE_PLACES_API_KEY });
facebookAdapter.init({ accessToken: process.env.FACEBOOK_ACCESS_TOKEN });
twitterAdapter.init({ bearerToken: process.env.TWITTER_BEARER_TOKEN });
linkedinAdapter.init({ accessToken: process.env.LINKEDIN_ACCESS_TOKEN });
stripeAdapter.init({ apiKey: process.env.STRIPE_SECRET_KEY });
instagramAdapter.init({ accessToken: process.env.INSTAGRAM_ACCESS_TOKEN });
youtubeAdapter.init({ apiKey: process.env.YOUTUBE_API_KEY });
sendgridAdapter.init({ apiKey: process.env.SENDGRID_API_KEY });
slackAdapter.init({ botToken: process.env.SLACK_BOT_TOKEN });
githubAdapter.init({ personalAccessToken: process.env.GITHUB_PAT });
hubspotAdapter.init({ apiKey: process.env.HUBSPOT_API_KEY });
mailchimpAdapter.init({ apiKey: process.env.MAILCHIMP_API_KEY, listId: process.env.MAILCHIMP_LIST_ID });

const adapters = [
  exampleAdapter,
  googleAdapter,
  facebookAdapter,
  twitterAdapter,
  linkedinAdapter,
  stripeAdapter,
  instagramAdapter,
  youtubeAdapter,
  sendgridAdapter,
  slackAdapter,
  githubAdapter,
  hubspotAdapter,
  mailchimpAdapter,
];

// Register all instantiated adapters in the shared registry so they can be
// resolved dynamically by provider name for the /integrations/:provider endpoint.
adapters.forEach(registerAdapter);

const app = express();
const port = process.env.PORT || 4000;

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ service: 'AutomateAi API', status: 'ok' });
});

app.get('/me', verifyAuth, (req, res) => {
  res.json({ uid: req.uid, token: req.token });
});

app.get('/integrations', (req, res) => {
  return res.json({ providers: listAdapters() });
});

app.get('/integrations/:provider', async (req, res) => {
  const provider = req.params.provider;
  const adapter = getAdapter(provider);
  if (!adapter) return res.status(404).json({ error: `Adapter not found: ${provider}` });

  const params = { ...req.query };
  if (params.limit) params.limit = Number(params.limit);

  const result = await adapter.fetchLeads(params);
  if (!result.success) return res.status(500).json({ error: result.error });
  return res.json({ provider, leads: result.data });
});

app.get('/integrations/google/oauth-url', (req, res) => {
  const url = googleOAuthAdapter.getAuthorizationUrl(req.query.state as string);
  return res.json({ authorizationUrl: url });
});

app.get('/integrations/google/oauth-callback', async (req, res) => {
  const code = req.query.code as string;
  if (!code) return res.status(400).json({ error: 'Missing code parameter' });
  const tokens = await googleOAuthAdapter.exchangeCode(code);
  if (!tokens.success) return res.status(500).json({ error: tokens.error });
  return res.json(tokens);
});

app.listen(port, () => {
  console.log(`API running on port ${port}`);
});
