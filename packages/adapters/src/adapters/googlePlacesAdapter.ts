import { BaseAdapter } from '../adapter';
import { AdapterResult, Lead } from '../types';
import axios from 'axios';

export class GooglePlacesAdapter extends BaseAdapter {
  apiKey?: string;

  constructor() {
    super('google-places');
  }

  init(config?: any) {
    this.apiKey = config?.apiKey || process.env.GOOGLE_PLACES_API_KEY;
  }

  async fetchLeads(params?: any): Promise<AdapterResult> {
    if (!this.apiKey) return { success: false, error: 'Missing Google Places API key' };
    const query = params?.query || params?.q || 'restaurants near me';
    const maxResults = params?.limit ? Number(params.limit) : 5;

    try {
      const url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(query)}&key=${this.apiKey}`;
      const resp = await axios.get(url);
      const results = resp.data.results || [];
      const leads: Lead[] = [];

      const slice = results.slice(0, Math.max(0, maxResults));
      for (const r of slice) {
        const lead: Lead = {
          id: r.place_id,
          name: r.name,
          source: 'google-places',
          raw: r,
        };

        // Fetch place details for phone & website when possible (limit calls)
        try {
          const detailsUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${r.place_id}&fields=formatted_phone_number,website,formatted_address&key=${this.apiKey}`;
          const d = await axios.get(detailsUrl);
          const details = d.data.result || {};
          if (details.formatted_phone_number) lead.phone = details.formatted_phone_number;
          if (details.website) (lead as any).website = details.website;
          if (details.formatted_address) (lead as any).address = details.formatted_address;
        } catch (err) {
          // ignore details errors
        }

        leads.push(lead);
      }

      return { success: true, data: leads };
    } catch (err: any) {
      return { success: false, error: err.message || 'Google Places fetch error' };
    }
  }
}
