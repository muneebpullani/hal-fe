import React from 'react';
import { Button } from '../ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '../ui/dropdown-menu';
import { Input } from '../ui/input';
import { Search, Type, Hash, Calendar, Mail, Link, CheckSquare, Users, Phone, Database, Calculator, FileText, Image, MousePointer } from 'lucide-react';

interface PropertyType {
  id: string;
  name: string;
  icon: React.ReactNode;
  description: string;
}

const PROPERTY_TYPES: PropertyType[] = [
  { id: 'string', name: 'Text', icon: <Type className="h-4 w-4" />, description: 'Single line text' },
  { id: 'number', name: 'Number', icon: <Hash className="h-4 w-4" />, description: 'Numeric values' },
  { id: 'email', name: 'Email', icon: <Mail className="h-4 w-4" />, description: 'Email addresses' },
  { id: 'url', name: 'URL', icon: <Link className="h-4 w-4" />, description: 'Web links' },
  { id: 'date', name: 'Date', icon: <Calendar className="h-4 w-4" />, description: 'Dates and times' },
  { id: 'boolean', name: 'Checkbox', icon: <CheckSquare className="h-4 w-4" />, description: 'True/false values' },
  { id: 'array', name: 'Array', icon: <Database className="h-4 w-4" />, description: 'List of values' },
  { id: 'object', name: 'Object', icon: <FileText className="h-4 w-4" />, description: 'Nested object data' },
];

interface PropertyTypeDropdownProps {
  onSelectType: (type: string, fieldName?: string) => void;
  children: React.ReactNode;
}

// Memoized type button component to prevent unnecessary re-renders
const TypeButton = React.memo(({ type, onClick }: { type: PropertyType; onClick: () => void }) => (
  <Button
    variant="ghost"
    className="justify-start h-auto p-2 text-left"
    onClick={onClick}
  >
    <div className="flex items-center space-x-2 w-full">
      <div className="text-gray-600">
        {type.icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-medium text-sm">{type.name}</div>
        <div className="text-xs text-gray-500 truncate">{type.description}</div>
      </div>
    </div>
  </Button>
));

export const PropertyTypeDropdown = React.memo(function PropertyTypeDropdown({ onSelectType, children }: PropertyTypeDropdownProps) {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [propertyName, setPropertyName] = React.useState('');

  // Memoize filtered types to prevent expensive filtering on every render
  const filteredTypes = React.useMemo(() => 
    PROPERTY_TYPES.filter(type =>
      type.name.toLowerCase().includes(searchTerm.toLowerCase())
    ), [searchTerm]
  );

  // Memoize the type selection handler
  const handleTypeSelect = React.useCallback((type: string) => {
    if (!propertyName.trim()) {
      // If no property name, just call with type
      onSelectType(type);
    } else {
      // If property name exists, call with both
      onSelectType(type, propertyName.trim());
    }
    setSearchTerm('');
    setPropertyName('');
  }, [onSelectType, propertyName]);

  // Memoize the property name change handler
  const handlePropertyNameChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setPropertyName(e.target.value);
  }, []);

  // Memoize the search term change handler
  const handleSearchChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  }, []);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {children}
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80" align="start">
        <div className="p-3">
          <div className="flex items-center space-x-2 mb-3">
            <Input
              placeholder="Type property name..."
              value={propertyName}
              onChange={handlePropertyNameChange}
              className="flex-1"
            />
            <Button size="sm" disabled={!propertyName}>
              ✓
            </Button>
          </div>
          
          <DropdownMenuLabel className="flex items-center space-x-2 px-0 py-2">
            <Search className="h-4 w-4" />
            <span>Select type</span>
          </DropdownMenuLabel>
          
          <Input
            placeholder="Search types..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="mb-2"
          />
          
          <div className="grid grid-cols-2 gap-1 max-h-48 overflow-y-auto">
            {filteredTypes.map((type) => (
              <TypeButton
                key={type.id}
                type={type}
                onClick={() => handleTypeSelect(type.id)}
              />
            ))}
          </div>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
});
