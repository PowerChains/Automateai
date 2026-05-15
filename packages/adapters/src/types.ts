export type Lead = {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  source?: string;
  raw?: any;
};

export type AdapterResult = {
  success: boolean;
  data?: Lead[];
  error?: string;
};
