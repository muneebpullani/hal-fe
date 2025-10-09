import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { WikiRecordEditForm } from '../../../components/wiki/WikiRecordEditForm';
import { InlineEditTitle, InlineEditDescription } from '../../../components/ui/inline-edit';
import { useCreateWikiRecord } from '../../../hooks/api/useWiki';
import { toast } from 'sonner';
import type { WikiRecordCreate } from '../../../types/wiki';

export default function CreateWikiRecord() {
  const navigate = useNavigate();
  const [isCreating, setIsCreating] = useState(false);
  const [title, setTitle] = useState('Untitled Wiki Record');
  const [description, setDescription] = useState('');
  
  const createRecordMutation = useCreateWikiRecord();

  const handleCreate = (data: WikiRecordCreate) => {
    createRecordMutation.mutate(data, {
      onSuccess: (newRecord) => {
        toast.success('Wiki record created successfully');
        navigate(`/data/wiki/edit/${newRecord.key}`);
      },
      onError: (error) => {
        toast.error(`Failed to create record: ${error.message || 'Unknown error'}`);
      }
    });
  };

  const handleCancel = () => {
    navigate('/data/wiki');
  };

  const handleTitleSave = (newTitle: string) => {
    setTitle(newTitle);
  };

  const handleDescriptionSave = (newDescription: string) => {
    setDescription(newDescription);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <InlineEditTitle
            value={title}
            onSave={handleTitleSave}
            placeholder="Untitled Wiki Record"
            className="text-muted-foreground"
          />
          <InlineEditDescription
            value={description}
            onSave={handleDescriptionSave}
            placeholder="Click to add a description"
          />
        </div>
      </div>

      {/* Form */}
      <WikiRecordEditForm
        onSubmit={handleCreate}
        onCancel={handleCancel}
        isLoading={createRecordMutation.isPending}
        isEditing={false}
        initialData={{
          title,
          description,
        }}
      />

      {/* Error Handling */}
      {createRecordMutation.error && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-800">Error</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-red-700">
              {createRecordMutation.error.message}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}




