import { BaseAdapter } from '../adapter';
import { AdapterResult, Lead } from '../types';
import axios from 'axios';

export class ExampleAdapter extends BaseAdapter {
  constructor() {
    super('example-provider');
  }

  async init() {
    // no-op for example
    return;
  }

  async fetchLeads(): Promise<AdapterResult> {
    try {
      const resp = await axios.get('https://jsonplaceholder.typicode.com/users');
      const leads: Lead[] = resp.data.map((u: any) => ({
        id: String(u.id),
        name: u.name,
        email: u.email,
        phone: u.phone,
        source: 'jsonplaceholder',
        raw: u,
      }));
      return { success: true, data: leads };
    } catch (err: any) {
      return { success: false, error: err.message || 'fetch error' };
    }
  }
}
