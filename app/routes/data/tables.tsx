import { DataSourceList } from '../../components/data/DataSourceList';
import { useTableDataSources } from '../../hooks/api/useDataSources';

export default function Tables() {
  const { data: tableDataSources = [], isLoading, error } = useTableDataSources();

  return (
    <DataSourceList
      dataSources={tableDataSources}
      isLoading={isLoading}
      error={error}
      type="table"
      title="Table Data Sources"
      description="Manage your structured data and database table sources"
      emptyMessage="No table data sources found"
    />
  );
}