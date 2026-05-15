import { AdapterResult } from './types';
import { BaseAdapter } from './adapter';

export type OAuthConfig = {
  clientId?: string;
  clientSecret?: string;
  redirectUri?: string;
  scopes?: string[];
  authBaseUrl?: string;
  tokenUrl?: string;
};

export type OAuthToken = {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  scope?: string;
  token_type?: string;
  id_token?: string;
};

export abstract class OAuthAdapter extends BaseAdapter {
  config: OAuthConfig;

  constructor(provider: string, config?: OAuthConfig) {
    super(provider);
    this.config = config || {};
  }

  abstract getAuthorizationUrl(state?: string): string;
  abstract exchangeCode(code: string): Promise<AdapterResult>;
  abstract refreshToken(refreshToken: string): Promise<AdapterResult>;
}
