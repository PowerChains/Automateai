import { Lead, AdapterResult } from './types';

export abstract class BaseAdapter {
  provider: string;
  constructor(provider: string) {
    this.provider = provider;
  }

  abstract init(config?: any): Promise<void> | void;
  abstract fetchLeads(params?: any): Promise<AdapterResult>;
}

const registry: Record<string, BaseAdapter> = {};

export function registerAdapter(adapter: BaseAdapter) {
  registry[adapter.provider] = adapter;
}

export function getAdapter(provider: string): BaseAdapter | undefined {
  return registry[provider];
}

export function listAdapters(): string[] {
  return Object.keys(registry);
}
