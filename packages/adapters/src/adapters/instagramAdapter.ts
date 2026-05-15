import { BaseAdapter } from '../adapter';
import { AdapterResult, Lead } from '../types';
import axios from 'axios';

export class InstagramAdapter extends BaseAdapter {
  accessToken?: string;

  constructor() {
    super('instagram');
  }

  init(config?: any) {
    this.accessToken = config?.accessToken || process.env.INSTAGRAM_ACCESS_TOKEN;
  }

  async fetchLeads(params?: any): Promise<AdapterResult> {
    if (!this.accessToken) return { success: false, error: 'Missing Instagram Access Token' };

    try {
      // Fetch Instagram business account followers
      const url = `https://graph.instagram.com/me?fields=id,username,name,biography,followers_count&access_token=${this.accessToken}`;
      const resp = await axios.get(url);
      const profile = resp.data;

      const leads: Lead[] = [
        {
          id: profile.id,
          name: profile.name || profile.username,
          source: 'instagram',
          raw: profile,
        },
      ];

      return { success: true, data: leads };
    } catch (err: any) {
      return { success: false, error: err.message || 'Instagram API error' };
    }
  }
}
