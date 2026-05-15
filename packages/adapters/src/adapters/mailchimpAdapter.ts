import { BaseAdapter } from '../adapter';
import { AdapterResult, Lead } from '../types';
import axios from 'axios';

export class MailchimpAdapter extends BaseAdapter {
  apiKey?: string;
  listId?: string;

  constructor() {
    super('mailchimp');
  }

  init(config?: any) {
    this.apiKey = config?.apiKey || process.env.MAILCHIMP_API_KEY;
    this.listId = config?.listId || process.env.MAILCHIMP_LIST_ID;
  }

  async fetchLeads(params?: any): Promise<AdapterResult> {
    if (!this.apiKey || !this.listId) return { success: false, error: 'Missing Mailchimp API Key or List ID' };

    try {
      // Extract datacenter from API key (e.g., "us1" from "key-us1")
      const datacenter = this.apiKey.split('-')[1] || 'us1';
      const url = `https://${datacenter}.api.mailchimp.com/3.0/lists/${this.listId}/members?count=20`;
      
      const resp = await axios.get(url, {
        auth: { username: 'anystring', password: this.apiKey },
      });

      const members = resp.data.members || [];
      const leads: Lead[] = members.slice(0, Number(params?.limit) || 10).map((member: any) => ({
        id: member.id,
        email: member.email_address,
        source: 'mailchimp',
        raw: member,
      }));

      return { success: true, data: leads };
    } catch (err: any) {
      return { success: false, error: err.message || 'Mailchimp API error' };
    }
  }
}
