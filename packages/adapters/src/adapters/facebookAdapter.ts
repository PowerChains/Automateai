import { BaseAdapter } from '../adapter';
import { AdapterResult, Lead } from '../types';
import axios from 'axios';

/**
 * FacebookAdapter connects to the Facebook Graph API and returns page-level leads.
 * It supports token-driven access and returns Facebook page metadata.
 */
export class FacebookAdapter extends BaseAdapter {
  accessToken?: string;

  constructor() {
    super('facebook');
  }

  init(config?: any) {
    this.accessToken = config?.accessToken || process.env.FACEBOOK_ACCESS_TOKEN;
  }

  async fetchLeads(params?: any): Promise<AdapterResult> {
    if (!this.accessToken) {
      return { success: false, error: 'Missing Facebook access token' };
    }

    try {
      const url = `https://graph.facebook.com/v18.0/me/accounts?fields=id,name,category,about,website,phone&access_token=${this.accessToken}`;
      const resp = await axios.get(url);
      const pages = resp.data.data || [];

      const leads: Lead[] = pages.slice(0, Number(params?.limit) || 10).map((page: any) => ({
        id: page.id,
        name: page.name,
        phone: page.phone,
        source: 'facebook',
        raw: page,
      }));

      return { success: true, data: leads };
    } catch (err: any) {
      return { success: false, error: err.message || 'Facebook API error' };
    }
  }
}
