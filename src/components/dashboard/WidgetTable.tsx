import { useState } from 'react';
import { Widget } from '@/store/dashboardStore';
import { getValueByPath, formatValue } from '@/lib/apiUtils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface WidgetTableProps {
  widget: Widget;
}

export function WidgetTable({ widget }: WidgetTableProps) {
  const [search, setSearch] = useState('');
  
  // Check if data is directly an array (root level)
  let arrayData: unknown[] | null = null;
  
  if (Array.isArray(widget.data)) {
    arrayData = widget.data;
  } else {
    // Find the first array field to use as table data source
    const arrayField = widget.selectedFields.find((f) => f.type === 'array');
    if (arrayField) {
      const fetchedData = getValueByPath(widget.data, arrayField.path);
      if (Array.isArray(fetchedData)) {
        arrayData = fetchedData;
      }
    }
  }

  if (!arrayData || arrayData.length === 0) {
    // Fallback to card-like display in table format
    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Field</TableHead>
            <TableHead className="text-right">Value</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {widget.selectedFields.map((field) => {
            const value = getValueByPath(widget.data, field.path);
            return (
              <TableRow key={field.path}>
                <TableCell className="font-medium">{field.label}</TableCell>
                <TableCell className="text-right font-mono">
                  {formatValue(value)}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    );
  }

  // Get columns from the first item
  const firstItem = arrayData[0];
  const columns = typeof firstItem === 'object' && firstItem !== null
    ? Object.keys(firstItem).filter(key => {
        const val = (firstItem as Record<string, unknown>)[key];
        return typeof val !== 'object' || val === null;
      }).slice(0, 6)
    : [];

  // Filter data based on search
  const filteredData = search
    ? arrayData.filter((row) => {
        if (typeof row !== 'object' || row === null) return false;
        return Object.values(row as Record<string, unknown>).some((val) =>
          String(val).toLowerCase().includes(search.toLowerCase())
        );
      })
    : arrayData;

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 h-8 bg-background/50"
        />
      </div>
      <ScrollArea className="h-56">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((col) => (
                <TableHead key={col} className="whitespace-nowrap text-xs">
                  {col}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredData.slice(0, 50).map((row, rowIndex) => (
              <TableRow key={rowIndex}>
                {columns.map((col) => (
                  <TableCell key={col} className="font-mono text-xs py-2">
                    {formatValue((row as Record<string, unknown>)[col])}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {filteredData.length === 0 && (
          <div className="py-8 text-center text-sm text-muted-foreground">
            No results found
          </div>
        )}
      </ScrollArea>
      <div className="text-xs text-muted-foreground text-right">
        Showing {Math.min(filteredData.length, 50)} of {arrayData.length} rows
      </div>
    </div>
  );
}
