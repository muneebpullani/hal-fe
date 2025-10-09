import { useState, useCallback } from 'react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';

export interface ParsedRow {
  [key: string]: any;
}

export interface ImportColumn {
  originalName: string;
  mappedFieldId?: string;
  suggestedType: 'text' | 'email' | 'number' | 'select' | 'date' | 'boolean' | 'url';
  sampleValues: string[];
  isAutoMapped?: boolean;
  matchConfidence?: number;
}

export interface ImportPreview {
  headers: string[];
  data: ParsedRow[];
  totalRows: number;
  columns: ImportColumn[];
}

export interface ImportState {
  file: File | null;
  preview: ImportPreview | null;
  isLoading: boolean;
  error: string | null;
  step: 'upload' | 'preview' | 'mapping' | 'importing';
  progress: number;
}

export function useFileImport() {
  const [state, setState] = useState<ImportState>({
    file: null,
    preview: null,
    isLoading: false,
    error: null,
    step: 'upload',
    progress: 0,
  });

  // Auto-mapping function to match import columns with existing fields
  const autoMapColumns = useCallback((columns: ImportColumn[], existingFields: any[]) => {
    return columns.map(column => {
      // First, try exact name match (case-insensitive)
      let matchedField = existingFields.find(field => 
        field.name.toLowerCase() === column.originalName.toLowerCase() ||
        field.label.toLowerCase() === column.originalName.toLowerCase()
      );

      // If no exact match, try fuzzy matching
      if (!matchedField) {
        const normalizedColumnName = column.originalName.toLowerCase().replace(/[^a-z0-9]/g, '');
        matchedField = existingFields.find(field => {
          const normalizedFieldName = field.name.toLowerCase().replace(/[^a-z0-9]/g, '');
          const normalizedFieldLabel = field.label.toLowerCase().replace(/[^a-z0-9]/g, '');
          return normalizedFieldName === normalizedColumnName || 
                 normalizedFieldLabel === normalizedColumnName ||
                 normalizedFieldName.includes(normalizedColumnName) ||
                 normalizedColumnName.includes(normalizedFieldName);
        });
      }

      // If still no match, try type-based matching
      if (!matchedField) {
        matchedField = existingFields.find(field => 
          field.type === column.suggestedType && !existingFields.some(f => f.id === field.id)
        );
      }

      return {
        ...column,
        mappedFieldId: matchedField?.id,
        isAutoMapped: !!matchedField,
        matchConfidence: matchedField ? getMatchConfidence(column, matchedField) : 0,
      };
    });
  }, []);

  // Calculate match confidence for better UX feedback
  const getMatchConfidence = useCallback((column: ImportColumn, field: any): number => {
    let confidence = 0;
    
    // Exact name match = high confidence
    if (field.name.toLowerCase() === column.originalName.toLowerCase() ||
        field.label.toLowerCase() === column.originalName.toLowerCase()) {
      confidence = 0.9;
    }
    // Partial name match = medium confidence
    else if (field.name.toLowerCase().includes(column.originalName.toLowerCase()) ||
             column.originalName.toLowerCase().includes(field.name.toLowerCase())) {
      confidence = 0.7;
    }
    // Type match = low confidence
    else if (field.type === column.suggestedType) {
      confidence = 0.4;
    }

    // Boost confidence if types also match
    if (field.type === column.suggestedType) {
      confidence += 0.1;
    }

    return Math.min(confidence, 1.0);
  }, []);

  const inferDataType = useCallback((values: string[]): ImportColumn['suggestedType'] => {
    const nonEmptyValues = values.filter(v => v && v.trim() !== '').slice(0, 10);
    
    if (nonEmptyValues.length === 0) return 'text';

    // Check for email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (nonEmptyValues.every(v => emailRegex.test(v))) return 'email';

    // Check for URL
    const urlRegex = /^https?:\/\/.+/;
    if (nonEmptyValues.every(v => urlRegex.test(v))) return 'url';

    // Check for number
    if (nonEmptyValues.every(v => !isNaN(Number(v)) && !isNaN(parseFloat(v)))) return 'number';

    // Check for boolean
    if (nonEmptyValues.every(v => ['true', 'false', 'yes', 'no', '1', '0'].includes(v.toLowerCase()))) return 'boolean';

    // Check for date
    if (nonEmptyValues.every(v => !isNaN(Date.parse(v)))) return 'date';

    // Check if it looks like a select field (limited unique values)
    const uniqueValues = [...new Set(nonEmptyValues)];
    if (uniqueValues.length <= 10 && uniqueValues.length < nonEmptyValues.length * 0.5) return 'select';

    return 'text';
  }, []);

  const parseCSV = useCallback((file: File): Promise<ImportPreview> => {
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          if (results.errors.length > 0) {
            reject(new Error(results.errors[0].message));
            return;
          }

          const data = results.data as ParsedRow[];
          const headers = results.meta.fields || [];
          
          const columns: ImportColumn[] = headers.map(header => {
            const columnValues = data.map(row => String(row[header] || '')).filter(Boolean);
            return {
              originalName: header,
              suggestedType: inferDataType(columnValues),
              sampleValues: columnValues.slice(0, 5),
              mappedFieldId: undefined, // Will be set by auto-mapping
            };
          });

          resolve({
            headers,
            data: data.slice(0, 100), // Preview first 100 rows
            totalRows: data.length,
            columns,
          });
        },
        error: (error) => reject(error),
      });
    });
  }, [inferDataType]);

  const parseExcel = useCallback((file: File): Promise<ImportPreview> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = e.target?.result;
          const workbook = XLSX.read(data, { type: 'binary' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];

          if (jsonData.length === 0) {
            reject(new Error('Excel file is empty'));
            return;
          }

          const headers = jsonData[0].map(String);
          const rows = jsonData.slice(1).map(row => {
            const obj: ParsedRow = {};
            headers.forEach((header, index) => {
              obj[header] = row[index] || '';
            });
            return obj;
          });

          const columns: ImportColumn[] = headers.map(header => {
            const columnValues = rows.map(row => String(row[header] || '')).filter(Boolean);
            return {
              originalName: header,
              suggestedType: inferDataType(columnValues),
              sampleValues: columnValues.slice(0, 5),
            };
          });

          resolve({
            headers,
            data: rows.slice(0, 100),
            totalRows: rows.length,
            columns,
          });
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = () => reject(new Error('Failed to read Excel file'));
      reader.readAsBinaryString(file);
    });
  }, [inferDataType]);

  const parseFile = useCallback(async (file: File) => {
    setState(prev => ({ ...prev, isLoading: true, error: null, file }));

    try {
      let preview: ImportPreview;

      if (file.name.endsWith('.csv')) {
        preview = await parseCSV(file);
      } else if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
        preview = await parseExcel(file);
      } else {
        throw new Error('Unsupported file format. Please use CSV or Excel files.');
      }

      setState(prev => ({
        ...prev,
        preview,
        isLoading: false,
        step: 'preview',
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to parse file',
        isLoading: false,
      }));
    }
  }, [parseCSV, parseExcel]);

  const updateColumnMapping = useCallback((originalName: string, mappedFieldId: string | undefined) => {
    setState(prev => ({
      ...prev,
      preview: prev.preview ? {
        ...prev.preview,
        columns: prev.preview.columns.map(col =>
          col.originalName === originalName
            ? { ...col, mappedFieldId }
            : col
        ),
      } : null,
    }));
  }, []);

  const resetImport = useCallback(() => {
    setState({
      file: null,
      preview: null,
      isLoading: false,
      error: null,
      step: 'upload',
      progress: 0,
    });
  }, []);

  const setStep = useCallback((step: ImportState['step']) => {
    setState(prev => ({ ...prev, step }));
  }, []);

  const updatePreview = useCallback((preview: ImportPreview) => {
    setState(prev => ({ ...prev, preview }));
  }, []);

  return {
    state,
    parseFile,
    updateColumnMapping,
    autoMapColumns,
    updatePreview,
    resetImport,
    setStep,
  };
}
