import React from 'react';
import { Button } from '../ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '../ui/dropdown-menu';
import { ArrowUpDown, ArrowUp, ArrowDown, Eye, EyeOff, MoreHorizontal, Edit, Trash2 } from 'lucide-react';

interface ColumnHeaderDropdownProps {
  columnName: string;
  columnIcon?: React.ReactNode;
  isSorted?: boolean;
  sortDirection?: 'asc' | 'desc';
  isVisible?: boolean;
  disabled?: boolean;
  onSort?: (direction: 'asc' | 'desc' | null) => void;
  onToggleVisibility?: () => void;
  onRename?: () => void;
  onDelete?: () => void;
  children: React.ReactNode;
}

export function ColumnHeaderDropdown({
  columnName,
  columnIcon,
  isSorted = false,
  sortDirection,
  isVisible = true,
  disabled = false,
  onSort,
  onToggleVisibility,
  onRename,
  onDelete,
  children
}: ColumnHeaderDropdownProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {children}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuItem onClick={() => onSort?.('asc')}>
          <ArrowUp className="mr-2 h-4 w-4" />
          Sort ascending
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onSort?.('desc')}>
          <ArrowDown className="mr-2 h-4 w-4" />
          Sort descending
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onSort?.(null)}>
          <ArrowUpDown className="mr-2 h-4 w-4" />
          Clear sorting
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem onClick={onToggleVisibility}>
          {isVisible ? (
            <>
              <EyeOff className="mr-2 h-4 w-4" />
              Hide column
            </>
          ) : (
            <>
              <Eye className="mr-2 h-4 w-4" />
              Show column
            </>
          )}
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem onClick={onRename} disabled={disabled}>
          <Edit className="mr-2 h-4 w-4" />
          Rename column
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onDelete} disabled={disabled} className="text-red-600">
          <Trash2 className="mr-2 h-4 w-4" />
          Delete column
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
