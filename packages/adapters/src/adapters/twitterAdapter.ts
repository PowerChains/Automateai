import { BaseAdapter } from '../adapter';
import { AdapterResult, Lead } from '../types';
import axios from 'axios';

export class TwitterAdapter extends BaseAdapter {
  bearerToken?: string;

  constructor() {
    super('twitter');
  }

  init(config?: any) {
    this.bearerToken = config?.bearerToken || process.env.TWITTER_BEARER_TOKEN;
  }

  async fetchLeads(params?: any): Promise<AdapterResult> {
    if (!this.bearerToken) return { success: false, error: 'Missing Twitter Bearer Token' };

    try {
      // Search for tweets matching query
      const q = params?.query || params?.q || '#business';
      const url = `https://api.twitter.com/2/tweets/search/recent?query=${encodeURIComponent(q)}&max_results=10&user.fields=username,name,public_metrics`;
      
      const resp = await axios.get(url, {
        headers: { Authorization: `Bearer ${this.bearerToken}` },
      });

      const tweets = resp.data.data || [];
      const leads: Lead[] = tweets.slice(0, Number(params?.limit) || 5).map((tweet: any) => ({
        id: tweet.id,
        name: tweet.text?.substring(0, 100) || 'Tweet',
        source: 'twitter',
        raw: tweet,
      }));

      return { success: true, data: leads };
    } catch (err: any) {
      return { success: false, error: err.message || 'Twitter API error' };
    }
  }
}
