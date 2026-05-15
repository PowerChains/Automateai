import { BaseAdapter } from '../adapter';
import { AdapterResult, Lead } from '../types';
import axios from 'axios';

export class YouTubeAdapter extends BaseAdapter {
  apiKey?: string;

  constructor() {
    super('youtube');
  }

  init(config?: any) {
    this.apiKey = config?.apiKey || process.env.YOUTUBE_API_KEY;
  }

  async fetchLeads(params?: any): Promise<AdapterResult> {
    if (!this.apiKey) return { success: false, error: 'Missing YouTube API Key' };

    try {
      // Search for videos matching query
      const q = params?.query || params?.q || 'business';
      const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(q)}&type=channel&maxResults=${Number(params?.limit) || 5}&key=${this.apiKey}`;
      
      const resp = await axios.get(url);
      const items = resp.data.items || [];
      const leads: Lead[] = items.map((item: any) => ({
        id: item.id.channelId,
        name: item.snippet.title,
        source: 'youtube',
        raw: item,
      }));

      return { success: true, data: leads };
    } catch (err: any) {
      return { success: false, error: err.message || 'YouTube API error' };
    }
  }
}
