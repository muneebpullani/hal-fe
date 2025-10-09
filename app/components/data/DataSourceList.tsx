import { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '../ui/empty';
import { MoreHorizontal, Trash2 } from 'lucide-react';
import { useDeleteTable } from '../../hooks/api/useTableSchema';
import { useDeleteWikiRecord } from '../../hooks/api/useWiki';
import { Input } from '../ui/input';
import { Skeleton } from '../ui/skeleton';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '../ui/table';
import { 
  Search, 
  Database, 
  FileText, 
  ExternalLink,
  Plus
} from 'lucide-react';
import { prefetchManager } from '../../lib/route-prefetching';
interface DataSourceListProps {
  dataSources: Array<{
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
  }>;
  isLoading: boolean;
  error: Error | null;
  type: 'wiki' | 'table';
  title: string;
  description: string;
  emptyMessage: string;
}

export function DataSourceList({
  dataSources,
  isLoading,
  error,
  type,
  title,
  description,
  emptyMessage
}: DataSourceListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  // Local optimistic delete lock to avoid duplicate clicks
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Filter data sources based on search term
  const filteredDataSources = dataSources.filter(source =>
    source.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    source.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    source.source_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'inactive':
        return 'bg-gray-100 text-gray-800';
      case 'error':
        return 'bg-red-100 text-red-800';
      case 'syncing':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getAccessModeColor = (accessMode: string) => {
    switch (accessMode.toLowerCase()) {
      case 'read':
        return 'bg-blue-100 text-blue-800';
      case 'write':
        return 'bg-orange-100 text-orange-800';
      case 'admin':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (timestamp: number) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp * 1000).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-600">
            <Database className="w-5 h-5" />
            Error Loading {title}
          </CardTitle>
          <CardDescription>
            There was an error loading the data sources. Please try again.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-red-600">{error.message}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          <p className="text-muted-foreground">{description}</p>
        </div>
        <Button asChild>
          <Link to={type === 'table' ? '/data/tables/create' : '/data/wiki/create'}>
            <Plus className="w-4 h-4 mr-2" />
            Add {type === 'wiki' ? 'Wiki' : 'Table'}
          </Link>
        </Button>
      </div>


      {/* Search */}
      <div className="flex items-center space-x-2 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={`Search ${type} sources...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
          />
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : filteredDataSources.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              {type === 'wiki' ? (
                <FileText className="h-6 w-6" />
              ) : (
                <Database className="h-6 w-6" />
              )}
            </EmptyMedia>
            <EmptyTitle>
              {searchTerm ? 'No matching sources found' : emptyMessage}
            </EmptyTitle>
            <EmptyDescription>
              {searchTerm 
                ? 'Try adjusting your search terms to find what you\'re looking for.'
                : `Create your first ${type} data source to get started with organizing your information.`
              }
            </EmptyDescription>
          </EmptyHeader>
          {!searchTerm && (
            <EmptyContent>
              <Button asChild>
                <Link to={type === 'table' ? '/data/tables/create' : '/data/wiki/create'}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add {type === 'wiki' ? 'Wiki' : 'Table'}
                </Link>
              </Button>
            </EmptyContent>
          )}
        </Empty>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead className="text-right">Updated</TableHead>
                <TableHead className="w-0 p-0 text-right" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDataSources.map((source) => (
                <TableRow 
                  key={source.data_source_id}
                  className="cursor-pointer hover:bg-gray-50 transition-colors"
                  onMouseEnter={() => {
                    // Prefetch data on hover for better UX
                    if (type === 'table') {
                      prefetchManager.prefetchOnInterest(source.data_source_id);
                    }
                  }}
                  onClick={() => {
                    // Prefetch critical data before navigation
                    if (type === 'table') {
                      prefetchManager.prefetchOnNavigation(source.data_source_id);
                    }
                    // Navigate to appropriate edit page
                    if (type === 'table') {
                      window.location.href = `/data/tables/edit/${source.data_source_id}`;
                    } else if (type === 'wiki') {
                      window.location.href = `/data/wiki/edit/${source.data_source_id}`;
                    }
                  }}
                >
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      {type === 'wiki' ? (
                        <FileText className="w-4 h-4 text-muted-foreground" />
                      ) : (
                        <Database className="w-4 h-4 text-muted-foreground" />
                      )}
                      <div>
                        <div className="font-semibold">
                          {type === 'table' ? `Table: ${source.source_name || source.name || 'Unnamed Table'}` : (source.name || 'Unnamed Source')}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {type === 'table' ? `Data table: ${source.source_name || source.name || 'Unnamed Table'}` : (source.description || '')}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="text-sm text-muted-foreground">
                      {formatDate(source.updated_at)}
                    </div>
                  </TableCell>
                  <TableCell className="w-0 p-0 text-right">
                    <div
                      onClick={(e) => {
                        // prevent row navigation when clicking menu
                        e.stopPropagation();
                      }}
                    >
                      <RowActions 
                        type={type}
                        id={source.data_source_id} 
                        disabled={deletingId === source.data_source_id} 
                        onStartDelete={() => setDeletingId(source.data_source_id)} 
                        onEndDelete={() => setDeletingId(null)} 
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

function RowActions({ 
  type, 
  id, 
  disabled, 
  onStartDelete, 
  onEndDelete 
}: { 
  type: 'wiki' | 'table';
  id: string; 
  disabled?: boolean; 
  onStartDelete?: () => void; 
  onEndDelete?: () => void; 
}) {
  const deleteTableMutation = useDeleteTable(id);
  const deleteWikiMutation = useDeleteWikiRecord();
  
  const handleDelete = async () => {
    if (disabled) return;
    
    const itemType = type === 'table' ? 'table source' : 'wiki record';
    const confirmed = window.confirm(`Delete this ${itemType}? This action cannot be undone.`);
    if (!confirmed) return;
    
    try {
      onStartDelete?.();
      
      if (type === 'table') {
        await deleteTableMutation.mutateAsync();
      } else {
        await deleteWikiMutation.mutateAsync(id);
      }
    } finally {
      onEndDelete?.();
    }
  };
  
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <MoreHorizontal className="h-4 w-4" />
          <span className="sr-only">Open menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={handleDelete} className="text-red-600">
          <Trash2 className="h-4 w-4 mr-2" /> Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
