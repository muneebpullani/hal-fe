import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { Switch } from '../ui/switch';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { 
  FileText, 
  Code, 
  List, 
  Hash, 
  Globe, 
  Save, 
  X,
  Plus,
  Trash2
} from 'lucide-react';
import type { WikiRecord, WikiRecordCreate, WikiRecordUpdate } from '../../types/wiki';

interface WikiRecordEditFormProps {
  record?: WikiRecord;
  onSubmit: (data: WikiRecordCreate | WikiRecordUpdate) => void;
  onCancel: () => void;
  isLoading?: boolean;
  isEditing?: boolean;
  initialData?: {
    title?: string;
    description?: string;
  };
}

const CONTENT_TYPES = [
  { value: 'text', label: 'Text', icon: FileText },
  { value: 'json', label: 'JSON', icon: Code },
  { value: 'array', label: 'Array', icon: List },
  { value: 'markdown', label: 'Markdown', icon: Hash },
  { value: 'html', label: 'HTML', icon: Globe },
] as const;

export function WikiRecordEditForm({
  record,
  onSubmit,
  onCancel,
  isLoading = false,
  isEditing = false,
  initialData
}: WikiRecordEditFormProps) {
  const [formData, setFormData] = useState({
    key: record?.key || '',
    title: record?.title || initialData?.title || '',
    description: record?.description || initialData?.description || '',
    content: record?.content || '',
    content_type: record?.content_type || 'text' as const,
    tags: record?.tags || [],
    is_active: record?.is_active ?? true,
  });

  const [newTag, setNewTag] = useState('');
  const [contentError, setContentError] = useState<string | null>(null);

  useEffect(() => {
    if (record) {
      setFormData({
        key: record.key,
        title: record.title,
        description: record.description || '',
        content: record.content,
        content_type: record.content_type,
        tags: record.tags,
        is_active: record.is_active,
      });
    } else if (initialData) {
      setFormData(prev => ({
        ...prev,
        title: initialData.title || prev.title,
        description: initialData.description || prev.description,
      }));
    }
  }, [record, initialData]);

  const validateContent = (content: any, contentType: string): string | null => {
    if (!content && contentType !== 'text') {
      return 'Content is required';
    }

    switch (contentType) {
      case 'json':
        try {
          if (typeof content === 'string') {
            JSON.parse(content);
          } else if (typeof content === 'object') {
            JSON.stringify(content);
          }
        } catch {
          return 'Invalid JSON format';
        }
        break;
      
      case 'array':
        if (!Array.isArray(content)) {
          return 'Content must be an array';
        }
        break;
      
      case 'html':
        if (typeof content !== 'string') {
          return 'HTML content must be a string';
        }
        break;
      
      case 'markdown':
        if (typeof content !== 'string') {
          return 'Markdown content must be a string';
        }
        break;
      
      case 'text':
        if (typeof content !== 'string') {
          return 'Text content must be a string';
        }
        break;
    }

    return null;
  };

  const handleContentChange = (value: string) => {
    let parsedContent = value;
    
    // Try to parse JSON content
    if (formData.content_type === 'json') {
      try {
        parsedContent = JSON.parse(value);
      } catch {
        // Keep as string if parsing fails, validation will catch it
        parsedContent = value;
      }
    } else if (formData.content_type === 'array') {
      try {
        parsedContent = JSON.parse(value);
        if (!Array.isArray(parsedContent)) {
          parsedContent = value; // Keep as string for validation to catch
        }
      } catch {
        parsedContent = value;
      }
    }

    setFormData(prev => ({ ...prev, content: parsedContent }));
    
    // Validate content
    const error = validateContent(parsedContent, formData.content_type);
    setContentError(error);
  };

  const handleContentTypeChange = (contentType: string) => {
    setFormData(prev => ({ ...prev, content_type: contentType as any }));
    
    // Reset content when changing type
    if (contentType === 'json' || contentType === 'array') {
      setFormData(prev => ({ ...prev, content: contentType === 'array' ? [] : {} }));
    } else {
      setFormData(prev => ({ ...prev, content: '' }));
    }
    
    setContentError(null);
  };

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }));
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Final validation
    const error = validateContent(formData.content, formData.content_type);
    if (error) {
      setContentError(error);
      return;
    }

    if (isEditing && record) {
      // Update existing record - only content and content_type
      const updateData: WikiRecordUpdate = {
        content: formData.content,
        content_type: formData.content_type,
      };
      onSubmit(updateData);
    } else {
      // Create new record - all fields needed
      const createData: WikiRecordCreate = {
        key: formData.key,
        title: formData.title,
        description: formData.description,
        content: formData.content,
        content_type: formData.content_type,
        tags: formData.tags,
        is_active: formData.is_active,
      };
      onSubmit(createData);
    }
  };

  const getContentPlaceholder = () => {
    switch (formData.content_type) {
      case 'json':
        return '{"key": "value", "array": [1, 2, 3]}';
      case 'array':
        return '["item1", "item2", "item3"]';
      case 'markdown':
        return '# Heading\n\nThis is **bold** text.';
      case 'html':
        return '<h1>Heading</h1>\n<p>This is a paragraph.</p>';
      default:
        return 'Enter your text content here...';
    }
  };

  const getContentValue = () => {
    if (formData.content_type === 'json' || formData.content_type === 'array') {
      return typeof formData.content === 'string' 
        ? formData.content 
        : JSON.stringify(formData.content, null, 2);
    }
    return String(formData.content || '');
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Select
              value={formData.content_type}
              onValueChange={handleContentTypeChange}
              disabled={isLoading}
            >
              <SelectTrigger className="w-auto h-6 text-xs px-2 py-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CONTENT_TYPES.map((type) => {
                  const Icon = type.icon;
                  return (
                    <SelectItem key={type.value} value={type.value}>
                      <div className="flex items-center space-x-2">
                        <Icon className="h-3 w-3" />
                        <span className="text-xs">{type.label}</span>
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Content */}
          <div className="space-y-2">
            <Textarea
              id="content"
              value={getContentValue()}
              onChange={(e) => handleContentChange(e.target.value)}
              placeholder={getContentPlaceholder()}
              className="min-h-[200px] font-mono text-sm"
              required
              disabled={isLoading}
            />
            {contentError && (
              <p className="text-sm text-red-600">{contentError}</p>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading || !!contentError}
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  {isEditing ? 'Updating...' : 'Creating...'}
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  {isEditing ? 'Update Record' : 'Create Record'}
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}



