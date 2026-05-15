import { BaseAdapter } from '../adapter';
import { AdapterResult, Lead } from '../types';
import axios from 'axios';

export class LinkedInAdapter extends BaseAdapter {
  accessToken?: string;

  constructor() {
    super('linkedin');
  }

  init(config?: any) {
    this.accessToken = config?.accessToken || process.env.LINKEDIN_ACCESS_TOKEN;
  }

  async fetchLeads(params?: any): Promise<AdapterResult> {
    if (!this.accessToken) return { success: false, error: 'Missing LinkedIn Access Token' };

    try {
      // Fetch LinkedIn profile info and connections
      const url = `https://api.linkedin.com/v2/me?projection=(id,firstName,lastName,profilePicture(displayImage))`;
      const resp = await axios.get(url, {
        headers: { Authorization: `Bearer ${this.accessToken}` },
      });

      const profile = resp.data;
      const leads: Lead[] = [
        {
          id: profile.id,
          name: `${profile.firstName} ${profile.lastName}`,
          source: 'linkedin',
          raw: profile,
        },
      ];

      return { success: true, data: leads };
    } catch (err: any) {
      return { success: false, error: err.message || 'LinkedIn API error' };
    }
  }
}
