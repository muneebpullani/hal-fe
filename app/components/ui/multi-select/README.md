# Multi-Select Component Documentation

A comprehensive multi-select component built with shadcn/ui components that allows selecting multiple values from a list of options.

## Features

- ✅ **Search/Filter**: Type to find specific options
- ✅ **Visual Selection**: Selected items appear as removable badges
- ✅ **Keyboard Navigation**: Full keyboard support
- ✅ **Accessibility**: Proper ARIA labels and screen reader support
- ✅ **Customizable**: Flexible styling and behavior options
- ✅ **Max Selections**: Optional limit on number of selections
- ✅ **Specialized Variants**: Pre-built components for common use cases

## Components

### `MultiSelect`
The base multi-select component for general use.

### `ModelMultiSelect`
Specialized component for selecting AI models.

### `ProviderMultiSelect`
Specialized component for selecting AI providers.

## Usage

### Basic Usage

```tsx
import { MultiSelect } from '~/components/ui/multi-select-combobox';

const options = [
  { value: 'option1', label: 'Option 1', description: 'First option' },
  { value: 'option2', label: 'Option 2', description: 'Second option' }
];

function MyComponent() {
  const [selectedValues, setSelectedValues] = useState<string[]>([]);

  return (
    <MultiSelect
      options={options}
      selectedValues={selectedValues}
      onSelectionChange={setSelectedValues}
    />
  );
}
```

### Model Selection

```tsx
import { ModelMultiSelect } from '~/components/ui/multi-select-combobox';

function ProviderSetup() {
  const [selectedModels, setSelectedModels] = useState<string[]>([]);

  return (
    <ModelMultiSelect
      models={availableModels}
      selectedModels={selectedModels}
      onSelectionChange={setSelectedModels}
    />
  );
}
```

### With Max Selections

```tsx
<MultiSelect
  options={options}
  selectedValues={selectedValues}
  onSelectionChange={setSelectedValues}
  maxSelections={5}
  showCount={true}
/>
```

## Props

### MultiSelect Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `options` | `MultiSelectOption[]` | - | Array of selectable options |
| `selectedValues` | `string[]` | - | Currently selected values |
| `onSelectionChange` | `(values: string[]) => void` | - | Callback when selection changes |
| `placeholder` | `string` | `"Select items..."` | Placeholder text |
| `searchPlaceholder` | `string` | `"Search..."` | Search input placeholder |
| `emptyMessage` | `string` | `"No items found."` | Message when no results |
| `className` | `string` | - | Additional CSS classes |
| `disabled` | `boolean` | `false` | Disable the component |
| `maxSelections` | `number` | - | Maximum number of selections |
| `showCount` | `boolean` | `true` | Show selection count |

### MultiSelectOption Interface

```tsx
interface MultiSelectOption {
  value: string;        // Unique identifier
  label: string;        // Display text
  description?: string;  // Optional description
}
```

## Examples

See `/app/components/examples/MultiSelectExamples.tsx` for comprehensive usage examples.

## Styling

The component uses shadcn/ui's design system and follows the neutral theme. All styling is customizable through the `className` prop and CSS variables.

## Accessibility

- Full keyboard navigation support
- Screen reader compatible
- Proper ARIA labels and roles
- Focus management
- High contrast support
