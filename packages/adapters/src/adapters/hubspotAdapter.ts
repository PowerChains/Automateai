import { BaseAdapter } from '../adapter';
import { AdapterResult, Lead } from '../types';
import axios from 'axios';

export class HubSpotAdapter extends BaseAdapter {
  apiKey?: string;

  constructor() {
    super('hubspot');
  }

  init(config?: any) {
    this.apiKey = config?.apiKey || process.env.HUBSPOT_API_KEY;
  }

  async fetchLeads(params?: any): Promise<AdapterResult> {
    if (!this.apiKey) return { success: false, error: 'Missing HubSpot API Key' };

    try {
      // Fetch HubSpot contacts
      const url = `https://api.hubapi.com/crm/v3/objects/contacts?limit=20&properties=firstname,lastname,email,phone`;
      const resp = await axios.get(url, {
        headers: { Authorization: `Bearer ${this.apiKey}` },
      });

      const contacts = resp.data.results || [];
      const leads: Lead[] = contacts.slice(0, Number(params?.limit) || 10).map((contact: any) => ({
        id: contact.id,
        name: `${contact.properties.firstname?.value || ''} ${contact.properties.lastname?.value || ''}`.trim(),
        email: contact.properties.email?.value,
        phone: contact.properties.phone?.value,
        source: 'hubspot',
        raw: contact,
      }));

      return { success: true, data: leads };
    } catch (err: any) {
      return { success: false, error: err.message || 'HubSpot API error' };
    }
  }
}
