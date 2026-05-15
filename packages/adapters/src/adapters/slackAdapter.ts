import { BaseAdapter } from '../adapter';
import { AdapterResult, Lead } from '../types';
import axios from 'axios';

export class SlackAdapter extends BaseAdapter {
  botToken?: string;

  constructor() {
    super('slack');
  }

  init(config?: any) {
    this.botToken = config?.botToken || process.env.SLACK_BOT_TOKEN;
  }

  async fetchLeads(params?: any): Promise<AdapterResult> {
    if (!this.botToken) return { success: false, error: 'Missing Slack Bot Token' };

    try {
      // Fetch Slack workspace members
      const url = `https://slack.com/api/users.list`;
      const resp = await axios.get(url, {
        headers: { Authorization: `Bearer ${this.botToken}` },
      });

      if (!resp.data.ok) return { success: false, error: resp.data.error || 'Slack API error' };

      const members = resp.data.members || [];
      const leads: Lead[] = members.slice(0, Number(params?.limit) || 10).map((member: any) => ({
        id: member.id,
        name: member.real_name || member.name,
        email: member.profile?.email,
        source: 'slack',
        raw: member,
      }));

      return { success: true, data: leads };
    } catch (err: any) {
      return { success: false, error: err.message || 'Slack API error' };
    }
  }
}
