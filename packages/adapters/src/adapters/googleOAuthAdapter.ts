import axios from 'axios';
import { OAuthAdapter, OAuthConfig, OAuthToken } from '../oAuthAdapter';
import { AdapterResult, Lead } from '../types';

export class GoogleOAuthAdapter extends OAuthAdapter {
  constructor(config?: OAuthConfig) {
    super('google-oauth', config);
  }

  init(config?: OAuthConfig) {
    this.config = { ...this.config, ...config };
  }

  getAuthorizationUrl(state = 'state-token') {
    const query = new URLSearchParams({
      client_id: this.config.clientId || '',
      redirect_uri: this.config.redirectUri || '',
      response_type: 'code',
      scope: (this.config.scopes || [
        'https://www.googleapis.com/auth/contacts.readonly',
        'openid',
        'profile',
        'email',
      ]).join(' '),
      access_type: 'offline',
      prompt: 'consent',
      state,
    });

    return `https://accounts.google.com/o/oauth2/v2/auth?${query.toString()}`;
  }

  private async requestToken(body: URLSearchParams): Promise<AdapterResult> {
    try {
      const resp = await axios.post('https://oauth2.googleapis.com/token', body.toString(), {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });
      return { success: true, data: resp.data } as any;
    } catch (err: any) {
      return { success: false, error: err.message || 'OAuth token exchange failed' };
    }
  }

  async exchangeCode(code: string): Promise<AdapterResult> {
    if (!this.config.clientId || !this.config.clientSecret || !this.config.redirectUri) {
      return { success: false, error: 'OAuth config missing clientId, clientSecret, or redirectUri' };
    }

    const body = new URLSearchParams({
      code,
      client_id: this.config.clientId,
      client_secret: this.config.clientSecret,
      redirect_uri: this.config.redirectUri,
      grant_type: 'authorization_code',
    });
    return this.requestToken(body);
  }

  async refreshToken(refreshToken: string): Promise<AdapterResult> {
    if (!this.config.clientId || !this.config.clientSecret) {
      return { success: false, error: 'OAuth config missing clientId or clientSecret' };
    }

    const body = new URLSearchParams({
      refresh_token: refreshToken,
      client_id: this.config.clientId,
      client_secret: this.config.clientSecret,
      grant_type: 'refresh_token',
    });
    return this.requestToken(body);
  }

  async fetchLeads(params?: any): Promise<AdapterResult> {
    const token: OAuthToken = params?.token;
    if (!token?.access_token) {
      return { success: false, error: 'Missing access token for Google People API' };
    }

    try {
      const resp = await axios.get('https://people.googleapis.com/v1/people/me/connections', {
        params: {
          personFields: 'names,emailAddresses,phoneNumbers,organizations',
          pageSize: params?.limit || 20,
        },
        headers: {
          Authorization: `Bearer ${token.access_token}`,
        },
      });

      const connections = resp.data.connections || [];
      const leads: Lead[] = connections.map((person: any) => ({
        id: person.resourceName,
        name: person.names?.[0]?.displayName,
        email: person.emailAddresses?.[0]?.value,
        phone: person.phoneNumbers?.[0]?.value,
        source: 'google-contacts',
        raw: person,
      }));
      return { success: true, data: leads };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to fetch Google contacts' };
    }
  }
}
