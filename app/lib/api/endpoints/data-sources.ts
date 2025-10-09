export const DATA_SOURCES_ENDPOINTS = {
  LIST: () => `/data-sources/`,
  LIST_BY_TYPE: (type: string) => `/data-sources/?data_source_type=${type}`,
} as const;

export type DataSourceEndpoint = 
  | ReturnType<typeof DATA_SOURCES_ENDPOINTS.LIST>
  | ReturnType<typeof DATA_SOURCES_ENDPOINTS.LIST_BY_TYPE>;
