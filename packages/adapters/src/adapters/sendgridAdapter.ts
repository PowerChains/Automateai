import { BaseAdapter } from '../adapter';
import { AdapterResult, Lead } from '../types';
import axios from 'axios';

export class SendGridAdapter extends BaseAdapter {
  apiKey?: string;

  constructor() {
    super('sendgrid');
  }

  init(config?: any) {
    this.apiKey = config?.apiKey || process.env.SENDGRID_API_KEY;
  }

  async fetchLeads(params?: any): Promise<AdapterResult> {
    if (!this.apiKey) return { success: false, error: 'Missing SendGrid API Key' };

    try {
      // Fetch marketing contacts
      const url = `https://api.sendgrid.com/v3/marketing/contacts?page_size=20`;
      const resp = await axios.get(url, {
        headers: { Authorization: `Bearer ${this.apiKey}` },
      });

      const contacts = resp.data.result || [];
      const leads: Lead[] = contacts.slice(0, Number(params?.limit) || 10).map((contact: any) => ({
        id: contact.id,
        name: contact.first_name || contact.email,
        email: contact.email,
        source: 'sendgrid',
        raw: contact,
      }));

      return { success: true, data: leads };
    } catch (err: any) {
      return { success: false, error: err.message || 'SendGrid API error' };
    }
  }
}
