/**
 * Multi-Select Combobox Component
 * 
 * A reusable multi-select component built with shadcn/ui components
 * that allows selecting multiple values from a list of options.
 * 
 * Features:
 * - Search/filter functionality
 * - Visual selection with badges
 * - Keyboard navigation
 * - Accessibility support
 * - Customizable styling
 */

import * as React from "react";
import { Check, ChevronsUpDown, X } from "lucide-react";
import { cn } from "~/lib/utils";
import { Button } from "~/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "~/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/popover";
import { Badge } from "~/components/ui/badge";

export interface MultiSelectOption {
  value: string;
  label: string;
  description?: string;
}

interface MultiSelectProps {
  options: MultiSelectOption[];
  selectedValues: string[];
  onSelectionChange: (selectedValues: string[]) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  className?: string;
  disabled?: boolean;
  maxSelections?: number;
  showCount?: boolean;
}

export function MultiSelect({
  options,
  selectedValues,
  onSelectionChange,
  placeholder = "Select items...",
  searchPlaceholder = "Search...",
  emptyMessage = "No items found.",
  className,
  disabled = false,
  maxSelections,
  showCount = true,
}: MultiSelectProps) {
  const [open, setOpen] = React.useState(false);

  const handleSelect = (currentValue: string) => {
    const isSelected = selectedValues.includes(currentValue);
    
    if (isSelected) {
      // Remove from selection
      onSelectionChange(selectedValues.filter(value => value !== currentValue));
    } else {
      // Add to selection (check max selections)
      if (maxSelections && selectedValues.length >= maxSelections) {
        return; // Don't add if max reached
      }
      onSelectionChange([...selectedValues, currentValue]);
    }
  };

  const handleRemove = (valueToRemove: string) => {
    onSelectionChange(selectedValues.filter(value => value !== valueToRemove));
  };

  const selectedOptions = options.filter(option => 
    selectedValues.includes(option.value)
  );

  const isMaxReached = maxSelections && selectedValues.length >= maxSelections;

  return (
    <div className={cn("w-full", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className={cn(
              "w-full justify-between min-h-[40px] h-auto",
              selectedValues.length > 0 && "h-auto py-2"
            )}
            disabled={disabled}
          >
            <div className="flex flex-wrap gap-1 flex-1">
              {selectedValues.length === 0 ? (
                <span className="text-muted-foreground">{placeholder}</span>
              ) : (
                selectedOptions.map((option) => (
                  <Badge
                    key={option.value}
                    variant="secondary"
                    className="text-xs px-2 py-1"
                  >
                    {option.label}
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemove(option.value);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          e.stopPropagation();
                          handleRemove(option.value);
                        }
                      }}
                      className="ml-1 hover:bg-muted-foreground/20 rounded-full p-0.5 cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1"
                      aria-label={`Remove ${option.label}`}
                    >
                      <X className="h-3 w-3" />
                    </span>
                  </Badge>
                ))
              )}
            </div>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0" align="start">
          <Command>
            <CommandInput placeholder={searchPlaceholder} className="h-9" />
            <CommandList>
              <CommandEmpty>{emptyMessage}</CommandEmpty>
              <CommandGroup>
                {options.map((option) => {
                  const isSelected = selectedValues.includes(option.value);
                  const isDisabled = !isSelected && isMaxReached;
                  
                  return (
                    <CommandItem
                      key={option.value}
                      value={option.value}
                      onSelect={() => handleSelect(option.value)}
                      disabled={isDisabled}
                      className={cn(
                        "cursor-pointer",
                        isDisabled && "opacity-50 cursor-not-allowed"
                      )}
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          isSelected ? "opacity-100" : "opacity-0"
                        )}
                      />
                      <div className="flex-1">
                        <div className="font-medium">{option.label}</div>
                        {option.description && (
                          <div className="text-sm text-muted-foreground">
                            {option.description}
                          </div>
                        )}
                      </div>
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      
      {showCount && (maxSelections || selectedValues.length > 0) && (
        <div className="text-xs text-muted-foreground mt-1">
          {selectedValues.length}{maxSelections ? `/${maxSelections}` : ''} selected
        </div>
      )}
    </div>
  );
}

// Specialized version for model selection
interface ModelMultiSelectProps {
  models: Array<{
    model_id: string;
    display_name: string;
    provider: string;
    description?: string;
  }>;
  selectedModels: string[];
  onSelectionChange: (selectedModels: string[]) => void;
  disabled?: boolean;
  className?: string;
  showCount?: boolean;
}

export function ModelMultiSelect({
  models,
  selectedModels,
  onSelectionChange,
  disabled = false,
  className,
  showCount = true,
}: ModelMultiSelectProps) {
  const options: MultiSelectOption[] = models.map(model => ({
    value: model.model_id,
    label: model.display_name,
    description: `${model.model_id} • ${model.provider}`,
  }));

  return (
    <MultiSelect
      options={options}
      selectedValues={selectedModels}
      onSelectionChange={onSelectionChange}
      placeholder="Select models to enable..."
      searchPlaceholder="Search models..."
      emptyMessage="No models found."
      className={className}
      disabled={disabled}
      showCount={showCount}
    />
  );
}

// Specialized version for provider selection
interface ProviderMultiSelectProps {
  providers: Array<{
    value: string;
    label: string;
    description?: string;
  }>;
  selectedProviders: string[];
  onSelectionChange: (selectedProviders: string[]) => void;
  disabled?: boolean;
  className?: string;
  showCount?: boolean;
}

export function ProviderMultiSelect({
  providers,
  selectedProviders,
  onSelectionChange,
  disabled = false,
  className,
  showCount = true,
}: ProviderMultiSelectProps) {
  const options: MultiSelectOption[] = providers.map(provider => ({
    value: provider.value,
    label: provider.label,
    description: provider.description,
  }));

  return (
    <MultiSelect
      options={options}
      selectedValues={selectedProviders}
      onSelectionChange={onSelectionChange}
      placeholder="Select providers..."
      searchPlaceholder="Search providers..."
      emptyMessage="No providers found."
      className={className}
      disabled={disabled}
      showCount={showCount}
    />
  );
}
