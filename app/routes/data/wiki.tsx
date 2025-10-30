import { DataSourceList } from '../../components/data/DataSourceList';
import { useWikiDataSources } from '../../hooks/api/useDataSources';
import { createMetaByKey } from '../../lib/utils/page-titles';

export const meta = createMetaByKey('WIKI');

export default function Wiki() {
  const { data: wikiDataSources = [], isLoading, error } = useWikiDataSources();

  return (
    <DataSourceList
      dataSources={wikiDataSources}
      isLoading={isLoading}
      error={error}
      type="wiki"
      title="Wiki Data Sources"
      description="Manage your knowledge base and documentation sources"
      emptyMessage="No wiki data sources found"
    />
  );
}

