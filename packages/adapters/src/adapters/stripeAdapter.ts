import { BaseAdapter } from '../adapter';
import { AdapterResult, Lead } from '../types';
import axios from 'axios';

export class StripeAdapter extends BaseAdapter {
  apiKey?: string;

  constructor() {
    super('stripe');
  }

  init(config?: any) {
    this.apiKey = config?.apiKey || process.env.STRIPE_SECRET_KEY;
  }

  async fetchLeads(params?: any): Promise<AdapterResult> {
    if (!this.apiKey) return { success: false, error: 'Missing Stripe Secret Key' };

    try {
      // Fetch customers from Stripe
      const url = `https://api.stripe.com/v1/customers?limit=20`;
      const resp = await axios.get(url, {
        auth: { username: this.apiKey, password: '' },
      });

      const customers = resp.data.data || [];
      const leads: Lead[] = customers.slice(0, Number(params?.limit) || 10).map((cust: any) => ({
        id: cust.id,
        name: cust.name || cust.email,
        email: cust.email,
        source: 'stripe',
        raw: cust,
      }));

      return { success: true, data: leads };
    } catch (err: any) {
      return { success: false, error: err.message || 'Stripe API error' };
    }
  }
}
