// Wiki API Endpoints
export const WIKI_ENDPOINTS = {
  RECORDS: {
    LIST: () => '/wiki/records',
    GET: (key: string) => `/wiki/records/${key}`,
    CREATE: () => '/wiki/records',
    UPDATE: (key: string) => `/wiki/records/${key}`,
    DELETE: (key: string) => `/wiki/records/${key}`,
  },
  SEARCH: {
    SEARCH: () => '/wiki/search',
  },
} as const;
















