import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { 
  FileText, 
  Code, 
  List, 
  Hash, 
  Globe, 
  Edit, 
  Trash2,
  Calendar,
  User,
  Tag
} from 'lucide-react';
import type { WikiRecord } from '../../types/wiki';

interface WikiContentDisplayProps {
  record: WikiRecord;
  onEdit?: () => void;
  onDelete?: () => void;
  isEditing?: boolean;
  showHeader?: boolean;
  showActions?: boolean;
}

const getContentTypeIcon = (contentType: string) => {
  switch (contentType) {
    case 'text':
      return <FileText className="h-4 w-4" />;
    case 'json':
      return <Code className="h-4 w-4" />;
    case 'array':
      return <List className="h-4 w-4" />;
    case 'markdown':
      return <Hash className="h-4 w-4" />;
    case 'html':
      return <Globe className="h-4 w-4" />;
    default:
      return <FileText className="h-4 w-4" />;
  }
};

const getContentTypeColor = (contentType: string) => {
  switch (contentType) {
    case 'text':
      return 'bg-blue-100 text-blue-800';
    case 'json':
      return 'bg-green-100 text-green-800';
    case 'array':
      return 'bg-purple-100 text-purple-800';
    case 'markdown':
      return 'bg-orange-100 text-orange-800';
    case 'html':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const formatDate = (dateString: string) => {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return 'Invalid date';
    }
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch (error) {
    return 'Invalid date';
  }
};

const renderContent = (content: any, contentType: string) => {
  switch (contentType) {
    case 'text':
      return (
        <div className="whitespace-pre-wrap font-mono text-sm">
          {content}
        </div>
      );
    
    case 'json':
      return (
        <pre className="bg-gray-50 p-4 rounded-lg overflow-x-auto font-mono text-sm">
          <code>{JSON.stringify(content, null, 2)}</code>
        </pre>
      );
    
    case 'array':
      return (
        <div className="space-y-2">
          {Array.isArray(content) ? (
            content.map((item, index) => (
              <div key={index} className="flex items-center space-x-2">
                <span className="font-mono text-sm font-medium text-gray-500">#{index + 1}</span>
                <span className="font-mono text-sm">{typeof item === 'object' ? JSON.stringify(item) : String(item)}</span>
              </div>
            ))
          ) : (
            <div className="font-mono text-sm text-gray-500">Invalid array content</div>
          )}
        </div>
      );
    
    case 'markdown':
      return (
        <div className="prose prose-sm max-w-none">
          <pre className="whitespace-pre-wrap font-mono text-sm">{content}</pre>
        </div>
      );
    
    case 'html':
      return (
        <div 
          className="prose prose-sm max-w-none font-mono text-sm"
          dangerouslySetInnerHTML={{ __html: content }}
        />
      );
    
    default:
      return (
        <div className="font-mono text-sm text-gray-500">
          Unsupported content type: {contentType}
        </div>
      );
  }
};

export function WikiContentDisplay({ 
  record, 
  onEdit, 
  onDelete, 
  isEditing = false,
  showHeader = true,
  showActions = true
}: WikiContentDisplayProps) {
  return (
    <div className="space-y-6">
      {/* Header - only show if showHeader is true */}
      {showHeader && (
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              {getContentTypeIcon(record.content_type)}
              <h1 className="text-2xl font-bold tracking-tight">{record.title}</h1>
            </div>
            {record.description && (
              <p className="text-muted-foreground text-sm leading-relaxed">
                {record.description}
              </p>
            )}
            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
              <div className="flex items-center space-x-1">
                <User className="h-3 w-3" />
                <span>{record.created_by}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Calendar className="h-3 w-3" />
                <span>Updated {formatDate(record.updated_at)}</span>
              </div>
            </div>
          </div>
          
          {showActions && (
            <div className="flex items-center space-x-2">
              <Badge 
                variant="outline" 
                className={getContentTypeColor(record.content_type)}
              >
                {getContentTypeIcon(record.content_type)}
                <span className="ml-1 capitalize">{record.content_type}</span>
              </Badge>
              
              {!record.is_active && (
                <Badge variant="secondary" className="bg-gray-100 text-gray-600">
                  Inactive
                </Badge>
              )}
              
              {onEdit && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onEdit}
                  disabled={isEditing}
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </Button>
              )}
              
              {onDelete && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onDelete}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </Button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Content */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="text-xs">
                {getContentTypeIcon(record.content_type)}
                <span className="ml-1 capitalize">{record.content_type}</span>
              </Badge>
            </div>
            {onEdit && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onEdit}
                className="h-8 w-8 p-0 hover:bg-muted"
              >
                <Edit className="h-5 w-5" />
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {renderContent(record.content, record.content_type)}
        </CardContent>
      </Card>

      {/* Metadata - Only show when showActions is true */}
      {showActions && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Record Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium text-muted-foreground">Key:</span>
                <div className="font-mono text-sm">{record.key}</div>
              </div>
              <div>
                <span className="font-medium text-muted-foreground">Content Type:</span>
                <div className="capitalize">{record.content_type}</div>
              </div>
              <div>
                <span className="font-medium text-muted-foreground">Created:</span>
                <div>{formatDate(record.created_at)}</div>
              </div>
              <div>
                <span className="font-medium text-muted-foreground">Last Updated:</span>
                <div>{formatDate(record.updated_at)}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
