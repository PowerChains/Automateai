import { BaseAdapter } from '../adapter';
import { AdapterResult, Lead } from '../types';
import axios from 'axios';

// GitHubAdapter fetches GitHub follower leads for the authenticated user.
// It uses a personal access token and converts follower data into a common Lead shape.
export class GitHubAdapter extends BaseAdapter {
  personalAccessToken?: string;

  constructor() {
    super('github');
  }

  init(config?: any) {
    this.personalAccessToken = config?.personalAccessToken || process.env.GITHUB_PAT;
  }

  async fetchLeads(params?: any): Promise<AdapterResult> {
    if (!this.personalAccessToken) return { success: false, error: 'Missing GitHub Personal Access Token' };

    try {
      // Fetch authenticated user's followers
      const url = `https://api.github.com/user/followers?per_page=10`;
      const resp = await axios.get(url, {
        headers: { Authorization: `Bearer ${this.personalAccessToken}` },
      });

      const followers = resp.data || [];
      const leads: Lead[] = followers.slice(0, Number(params?.limit) || 10).map((follower: any) => ({
        id: String(follower.id),
        name: follower.login,
        source: 'github',
        raw: follower,
      }));

      return { success: true, data: leads };
    } catch (err: any) {
      return { success: false, error: err.message || 'GitHub API error' };
    }
  }
}
