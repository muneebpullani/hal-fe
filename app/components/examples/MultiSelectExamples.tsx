/**
 * Multi-Select Component Examples
 * 
 * This file demonstrates various use cases for the MultiSelect component
 * and its specialized variants (ModelMultiSelect, ProviderMultiSelect).
 */

import React from 'react';
import { MultiSelect, ModelMultiSelect, ProviderMultiSelect } from '~/components/ui/multi-select-combobox';

// Example data
const sampleModels = [
  {
    model_id: 'claude-3-5-sonnet-20241022',
    display_name: 'Claude 3.5 Sonnet',
    provider: 'anthropic',
    description: 'Most capable model for complex tasks'
  },
  {
    model_id: 'claude-3-5-haiku-20241022',
    display_name: 'Claude 3.5 Haiku',
    provider: 'anthropic',
    description: 'Fast and cost-effective model'
  },
  {
    model_id: 'gpt-4o',
    display_name: 'GPT-4o',
    provider: 'openai',
    description: 'Latest OpenAI model'
  },
  {
    model_id: 'gpt-3.5-turbo',
    display_name: 'GPT-3.5 Turbo',
    provider: 'openai',
    description: 'Fast and efficient OpenAI model'
  }
];

const sampleProviders = [
  {
    value: 'anthropic',
    label: 'Anthropic',
    description: 'Claude models for advanced reasoning'
  },
  {
    value: 'openai',
    label: 'OpenAI',
    description: 'GPT models for various tasks'
  },
  {
    value: 'azure-openai',
    label: 'Azure OpenAI',
    description: 'Enterprise OpenAI models'
  }
];

const sampleTags = [
  { value: 'urgent', label: 'Urgent', description: 'High priority items' },
  { value: 'bug', label: 'Bug', description: 'Issues that need fixing' },
  { value: 'feature', label: 'Feature', description: 'New functionality' },
  { value: 'enhancement', label: 'Enhancement', description: 'Improvements to existing features' },
  { value: 'documentation', label: 'Documentation', description: 'Documentation updates' }
];

// Example usage components
export function MultiSelectExamples() {
  const [selectedModels, setSelectedModels] = React.useState<string[]>([]);
  const [selectedProviders, setSelectedProviders] = React.useState<string[]>([]);
  const [selectedTags, setSelectedTags] = React.useState<string[]>([]);

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold mb-8">Multi-Select Component Examples</h1>
      
      {/* Model Multi-Select Example */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Model Multi-Select</h2>
        <p className="text-muted-foreground">
          Select multiple AI models for your provider configuration.
        </p>
        <ModelMultiSelect
          models={sampleModels}
          selectedModels={selectedModels}
          onSelectionChange={setSelectedModels}
        />
        <div className="text-sm text-muted-foreground">
          Selected: {selectedModels.length} models
        </div>
      </div>

      {/* Provider Multi-Select Example */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Provider Multi-Select</h2>
        <p className="text-muted-foreground">
          Select multiple AI providers for your configuration.
        </p>
        <ProviderMultiSelect
          providers={sampleProviders}
          selectedProviders={selectedProviders}
          onSelectionChange={setSelectedProviders}
        />
        <div className="text-sm text-muted-foreground">
          Selected: {selectedProviders.length} providers
        </div>
      </div>

      {/* Generic Multi-Select Example */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Generic Multi-Select</h2>
        <p className="text-muted-foreground">
          Select multiple tags with custom options and max selection limit.
        </p>
        <MultiSelect
          options={sampleTags}
          selectedValues={selectedTags}
          onSelectionChange={setSelectedTags}
          placeholder="Select tags..."
          searchPlaceholder="Search tags..."
          emptyMessage="No tags found."
          maxSelections={3}
          showCount={true}
        />
        <div className="text-sm text-muted-foreground">
          Selected: {selectedTags.length}/3 tags
        </div>
      </div>

      {/* State Display */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Current State</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gray-100 p-4 rounded">
            <h3 className="font-medium mb-2">Selected Models</h3>
            <pre className="text-xs overflow-auto">
              {JSON.stringify(selectedModels, null, 2)}
            </pre>
          </div>
          <div className="bg-gray-100 p-4 rounded">
            <h3 className="font-medium mb-2">Selected Providers</h3>
            <pre className="text-xs overflow-auto">
              {JSON.stringify(selectedProviders, null, 2)}
            </pre>
          </div>
          <div className="bg-gray-100 p-4 rounded">
            <h3 className="font-medium mb-2">Selected Tags</h3>
            <pre className="text-xs overflow-auto">
              {JSON.stringify(selectedTags, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}

// Usage examples for different scenarios
export const usageExamples = {
  // Basic usage
  basic: `
<MultiSelect
  options={[
    { value: 'option1', label: 'Option 1' },
    { value: 'option2', label: 'Option 2' }
  ]}
  selectedValues={selectedValues}
  onSelectionChange={setSelectedValues}
/>
  `,

  // With max selections
  withMaxSelections: `
<MultiSelect
  options={options}
  selectedValues={selectedValues}
  onSelectionChange={setSelectedValues}
  maxSelections={5}
  showCount={true}
/>
  `,

  // Model selection
  modelSelection: `
<ModelMultiSelect
  models={availableModels}
  selectedModels={selectedModels}
  onSelectionChange={setSelectedModels}
/>
  `,

  // Provider selection
  providerSelection: `
<ProviderMultiSelect
  providers={availableProviders}
  selectedProviders={selectedProviders}
  onSelectionChange={setSelectedProviders}
/>
  `
};
