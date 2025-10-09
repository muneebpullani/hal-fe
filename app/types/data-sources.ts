// Data Sources API response types
export interface DataSource {
  data_source_id: string;
  tenant_id: string;
  data_source_type: string;
  name: string;
  description: string;
  source_id: string;
  source_name: string;
  access_mode: string;
  status: string;
  created_at: number;
  updated_at: number;
  created_by: string;
  tools_available: string[];
}
