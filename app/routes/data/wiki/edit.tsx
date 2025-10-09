import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Input } from '../../../components/ui/input';
import { InlineEditTitle, InlineEditDescription } from '../../../components/ui/inline-edit';
import { WikiContentDisplay } from '../../../components/wiki/WikiContentDisplay';
import { WikiRecordEditForm } from '../../../components/wiki/WikiRecordEditForm';
import { useWikiRecord } from '../../../hooks/api/useWiki';
import { useUpdateWikiRecord, useDeleteWikiRecord } from '../../../hooks/api/useWiki';
import { toast } from 'sonner';
import { 
  FileText, 
  Edit, 
  Trash2, 
  ArrowLeft,
  Check, 
  X,
  Loader2,
  Eye,
  Info,
  Plus,
  Tag
} from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../../../components/ui/alert-dialog';
import type { WikiRecordUpdate } from '../../../types/wiki';

export default function WikiRecordEdit() {
  const { recordKey } = useParams();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState<'content' | 'info'>('content');
  const [isEditingTags, setIsEditingTags] = useState(false);
  const [editingTags, setEditingTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');

  // Fetch wiki record
  const { data: record, isLoading, error } = useWikiRecord(recordKey || '');
  
  // Mutations
  const updateRecordMutation = useUpdateWikiRecord(recordKey || '');
  const deleteRecordMutation = useDeleteWikiRecord();

  // Handle title updates
  const handleTitleSave = React.useCallback((newTitle: string) => {
    if (!recordKey || !record || !newTitle.trim()) {
      return;
    }

    const trimmedTitle = newTitle.trim();
    if (trimmedTitle === record.title) {
      return;
    }

    updateRecordMutation.mutate(
      { title: trimmedTitle },
      {
        onSuccess: () => {
          toast.success('Title updated successfully');
        },
        onError: (error) => {
          toast.error(`Failed to update title: ${error.message || 'Unknown error'}`);
        }
      }
    );
  }, [recordKey, record, updateRecordMutation]);

  // Handle description updates
  const handleDescriptionSave = React.useCallback((newDescription: string) => {
    if (!recordKey || !record) {
      return;
    }

    if (newDescription === record.description) {
      return;
    }

    updateRecordMutation.mutate(
      { description: newDescription },
      {
        onSuccess: () => {
          toast.success('Description updated successfully');
        },
        onError: (error) => {
          toast.error(`Failed to update description: ${error.message || 'Unknown error'}`);
        }
      }
    );
  }, [recordKey, record, updateRecordMutation]);

  // Handle status updates
  const handleStatusSave = React.useCallback((newStatus: boolean) => {
    if (!recordKey || !record) {
      return;
    }

    if (newStatus === record.is_active) {
      return;
    }

    updateRecordMutation.mutate(
      { is_active: newStatus },
      {
        onSuccess: () => {
          toast.success(`Record ${newStatus ? 'activated' : 'deactivated'} successfully`);
        },
        onError: (error) => {
          toast.error(`Failed to update status: ${error.message || 'Unknown error'}`);
        }
      }
    );
  }, [recordKey, record, updateRecordMutation]);

  // Handle tags editing
  const handleTagsEdit = () => {
    if (record?.tags) {
      setEditingTags([...record.tags]);
      setIsEditingTags(true);
    }
  };

  const handleTagsSave = () => {
    if (!recordKey || !record) {
      setIsEditingTags(false);
      return;
    }

    const trimmedTags = editingTags.filter(tag => tag.trim()).map(tag => tag.trim());
    if (JSON.stringify(trimmedTags.sort()) === JSON.stringify(record.tags?.sort() || [])) {
      setIsEditingTags(false);
      return;
    }

    updateRecordMutation.mutate(
      { tags: trimmedTags },
      {
        onSuccess: () => {
          toast.success('Tags updated successfully');
          setIsEditingTags(false);
        },
        onError: (error) => {
          toast.error(`Failed to update tags: ${error.message || 'Unknown error'}`);
          setEditingTags(record.tags || []);
        }
      }
    );
  };

  const handleTagsCancel = () => {
    if (record?.tags) {
      setEditingTags([...record.tags]);
    }
    setIsEditingTags(false);
  };

  const addTag = () => {
    if (newTag.trim() && !editingTags.includes(newTag.trim())) {
      setEditingTags([...editingTags, newTag.trim()]);
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setEditingTags(editingTags.filter(tag => tag !== tagToRemove));
  };

  const handleTagsKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    } else if (e.key === 'Escape') {
      handleTagsCancel();
    }
  };

  // Handle record update
  const handleRecordUpdate = (data: WikiRecordUpdate) => {
    updateRecordMutation.mutate(data, {
      onSuccess: () => {
        toast.success('Wiki record updated successfully');
        setIsEditing(false);
      },
      onError: (error) => {
        toast.error(`Failed to update record: ${error.message || 'Unknown error'}`);
      }
    });
  };

  // Handle record deletion
  const handleRecordDelete = () => {
    if (!recordKey) return;

    deleteRecordMutation.mutate(recordKey, {
      onSuccess: () => {
        toast.success('Wiki record deleted successfully');
        navigate('/data/wiki');
      },
      onError: (error) => {
        toast.error(`Failed to delete record: ${error.message || 'Unknown error'}`);
      }
    });
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading wiki record...</span>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <Card className="border-red-200 bg-red-50">
        <CardHeader>
          <CardTitle className="text-red-800">Error</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-red-700">
            {error.message || 'Failed to load wiki record'}
          </p>
          <Button 
            variant="outline" 
            onClick={() => navigate('/data/wiki')}
            className="mt-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Wiki
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Not found state
  if (!record) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Record Not Found</CardTitle>
          <CardDescription>
            The wiki record with key "{recordKey}" could not be found.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            variant="outline" 
            onClick={() => navigate('/data/wiki')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Wiki
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <InlineEditTitle
          value={record.title}
          onSave={handleTitleSave}
          placeholder="Untitled Wiki Record"
          validate={(value) => {
            if (!value.trim()) return "Title is required";
            if (value.length > 200) return "Title must be less than 200 characters";
            return null;
          }}
        />
        <InlineEditDescription
          value={record.description || ''}
          onSave={handleDescriptionSave}
          placeholder="Click to add a description"
        />
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 rounded-lg bg-muted p-1">
        <Button
          variant={activeTab === 'content' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setActiveTab('content')}
          className="flex items-center space-x-2"
        >
          <Eye className="h-4 w-4" />
          <span>Content</span>
        </Button>
        <Button
          variant={activeTab === 'info' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setActiveTab('info')}
          className="flex items-center space-x-2"
        >
          <Info className="h-4 w-4" />
          <span>Info</span>
        </Button>
      </div>

      {/* Content */}
      {activeTab === 'content' ? (
        <div className="space-y-4">
          {/* Content Display */}
          {isEditing ? (
            <WikiRecordEditForm
              record={record}
              onSubmit={handleRecordUpdate}
              onCancel={() => setIsEditing(false)}
              isLoading={updateRecordMutation.isPending}
              isEditing={true}
            />
          ) : (
            <WikiContentDisplay
              record={record}
              showHeader={false}
              showActions={false}
              onEdit={() => setIsEditing(true)}
            />
          )}
        </div>
      ) : (
        /* Info Tab */
        <div className="space-y-6">
          <Card>
            <CardContent className="space-y-3 pt-6">
              <div className="space-y-3">
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium text-muted-foreground w-24">Key:</span>
                  <span className="text-sm font-mono bg-muted px-2 py-1 rounded">{record.key}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium text-muted-foreground w-24">Content Type:</span>
                  <span className="text-sm">{record.content_type}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium text-muted-foreground w-24">Created:</span>
                  <span className="text-sm">{new Date(record.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium text-muted-foreground w-24">Last Updated:</span>
                  <span className="text-sm">{new Date(record.updated_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium text-muted-foreground w-24">Status:</span>
                  <div 
                    className="cursor-pointer hover:bg-muted/50 rounded-sm px-1 py-0.5 transition-colors group flex items-center gap-1"
                    onClick={() => handleStatusSave(!record.is_active)}
                  >
                    <Badge variant={record.is_active ? "default" : "secondary"}>
                      {record.is_active ? "Active" : "Inactive"}
                    </Badge>
                    <Edit className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium text-muted-foreground w-24">Tags:</span>
                  <div className="flex items-center">
                    {isEditingTags ? (
                      <div className="space-y-2">
                        <div className="flex flex-wrap gap-1">
                          {editingTags.map((tag, index) => (
                            <Badge key={index} variant="secondary" className="flex items-center gap-1 text-xs">
                              {tag}
                              <button
                                type="button"
                                onClick={() => removeTag(tag)}
                                className="ml-1 hover:text-red-600"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          ))}
                        </div>
                        <div className="flex space-x-2">
                          <Input
                            value={newTag}
                            onChange={(e) => setNewTag(e.target.value)}
                            placeholder="Add a tag"
                            onKeyDown={handleTagsKeyDown}
                            className="text-sm"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={addTag}
                            disabled={!newTag.trim()}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                        <div className="flex space-x-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleTagsSave}
                            disabled={updateRecordMutation.isPending}
                          >
                            <Check className="h-3 w-3 mr-1" />
                            Save
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleTagsCancel}
                          >
                            <X className="h-3 w-3 mr-1" />
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div 
                        className="flex flex-wrap gap-1 cursor-pointer hover:bg-muted/50 rounded-sm px-1 py-0.5 transition-colors group"
                        onClick={handleTagsEdit}
                      >
                        {record.tags && record.tags.length > 0 ? (
                          record.tags.map((tag) => (
                            <Badge key={tag} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-sm text-muted-foreground">Click to add tags</span>
                        )}
                        <Edit className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity ml-1" />
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Delete Button */}
              <div className="flex justify-start pt-4">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete Record
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Wiki Record</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete "{record.title}"? This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleRecordDelete}
                        className="bg-red-600 hover:bg-red-700"
                        disabled={deleteRecordMutation.isPending}
                      >
                        {deleteRecordMutation.isPending ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Deleting...
                          </>
                        ) : (
                          'Delete'
                        )}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Error Handling */}
      {(updateRecordMutation.error || deleteRecordMutation.error) && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-800">Error</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-red-700">
              {updateRecordMutation.error?.message || deleteRecordMutation.error?.message}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
