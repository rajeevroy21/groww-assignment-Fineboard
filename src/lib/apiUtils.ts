export interface ApiField {
  path: string;
  label: string;
  type: string;
  value: unknown;
  isArray: boolean;
  arrayLength?: number;
}

export function flattenObject(
  obj: unknown,
  prefix = '',
  result: ApiField[] = []
): ApiField[] {
  if (obj === null || obj === undefined) {
    return result;
  }

  if (Array.isArray(obj)) {
    result.push({
      path: prefix || 'root',
      label: prefix.split('.').pop() || 'root',
      type: 'array',
      value: obj,
      isArray: true,
      arrayLength: obj.length,
    });
    
    // Also flatten first item to show structure
    if (obj.length > 0 && typeof obj[0] === 'object') {
      flattenObject(obj[0], `${prefix}[0]`, result);
    }
    return result;
  }

  if (typeof obj === 'object') {
    const entries = Object.entries(obj as Record<string, unknown>);
    for (const [key, value] of entries) {
      const newPath = prefix ? `${prefix}.${key}` : key;
      
      if (Array.isArray(value)) {
        result.push({
          path: newPath,
          label: key,
          type: 'array',
          value: value,
          isArray: true,
          arrayLength: value.length,
        });
        
        if (value.length > 0 && typeof value[0] === 'object') {
          flattenObject(value[0], `${newPath}[0]`, result);
        }
      } else if (typeof value === 'object' && value !== null) {
        flattenObject(value, newPath, result);
      } else {
        result.push({
          path: newPath,
          label: key,
          type: typeof value,
          value: value,
          isArray: false,
        });
      }
    }
    return result;
  }

  result.push({
    path: prefix || 'value',
    label: prefix.split('.').pop() || 'value',
    type: typeof obj,
    value: obj,
    isArray: false,
  });

  return result;
}

export function getValueByPath(obj: unknown, path: string): unknown {
  const keys = path.replace(/\[(\d+)\]/g, '.$1').split('.');
  let current: unknown = obj;

  for (const key of keys) {
    if (current === null || current === undefined) return undefined;
    if (typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[key];
  }

  return current;
}

export function formatValue(value: unknown): string {
  if (value === null || value === undefined) return '-';
  if (typeof value === 'number') {
    if (Math.abs(value) >= 1000000) {
      return (value / 1000000).toFixed(2) + 'M';
    }
    if (Math.abs(value) >= 1000) {
      return (value / 1000).toFixed(2) + 'K';
    }
    if (!Number.isInteger(value)) {
      return value.toFixed(4);
    }
    return value.toLocaleString();
  }
  if (typeof value === 'string') {
    // Check if it's a large number string
    if (/^\d+\.?\d*$/.test(value) && value.length > 10) {
      const num = parseFloat(value);
      if (num >= 1000000) {
        return (num / 1000000).toFixed(2) + 'M';
      }
      if (num >= 1000) {
        return (num / 1000).toFixed(2) + 'K';
      }
      return num.toFixed(4);
    }
    return value;
  }
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (Array.isArray(value)) return `[${value.length} items]`;
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

export async function testApiConnection(url: string): Promise<{
  success: boolean;
  data?: unknown;
  fields?: ApiField[];
  error?: string;
}> {
  try {
    const response = await fetch(url);
    
    if (!response.ok) {
      return {
        success: false,
        error: `HTTP ${response.status}: ${response.statusText}`,
      };
    }

    const data = await response.json();
    const fields = flattenObject(data);

    return {
      success: true,
      data,
      fields,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to connect to API',
    };
  }
}

export async function fetchApiData(url: string): Promise<{
  success: boolean;
  data?: unknown;
  error?: string;
}> {
  try {
    const response = await fetch(url);
    
    if (!response.ok) {
      return {
        success: false,
        error: `HTTP ${response.status}: ${response.statusText}`,
      };
    }

    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch data',
    };
  }
}
