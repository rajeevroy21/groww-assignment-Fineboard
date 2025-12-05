import { Widget } from '@/store/dashboardStore';
import { getValueByPath } from '@/lib/apiUtils';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
} from 'recharts';

interface WidgetChartProps {
  widget: Widget;
}

export function WidgetChart({ widget }: WidgetChartProps) {
  // Check if data is directly an array (root level)
  let arrayData: unknown[] | null = null;
  
  if (Array.isArray(widget.data)) {
    arrayData = widget.data;
  } else {
    // Find array field for chart data
    const arrayField = widget.selectedFields.find((f) => f.type === 'array');
    if (arrayField) {
      const fetchedData = getValueByPath(widget.data, arrayField.path);
      if (Array.isArray(fetchedData)) {
        arrayData = fetchedData;
      }
    }
  }
  
  if (!arrayData || arrayData.length === 0) {
    // Single value display as a simple chart
    const dataPoints = widget.selectedFields.map((field, index) => {
      const value = getValueByPath(widget.data, field.path);
      const numValue = typeof value === 'string' ? parseFloat(value) : (typeof value === 'number' ? value : 0);
      return {
        name: field.label,
        value: numValue,
        index,
      };
    });

    return (
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={dataPoints}>
            <defs>
              <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(152, 69%, 45%)" stopOpacity={0.8} />
                <stop offset="95%" stopColor="hsl(152, 69%, 45%)" stopOpacity={0.2} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(217, 33%, 20%)" />
            <XAxis
              dataKey="name"
              tick={{ fill: 'hsl(215, 20%, 55%)', fontSize: 10 }}
              axisLine={{ stroke: 'hsl(217, 33%, 20%)' }}
            />
            <YAxis
              tick={{ fill: 'hsl(215, 20%, 55%)', fontSize: 10 }}
              axisLine={{ stroke: 'hsl(217, 33%, 20%)' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(222, 47%, 9%)',
                border: '1px solid hsl(217, 33%, 20%)',
                borderRadius: '8px',
                color: 'hsl(210, 40%, 98%)',
              }}
            />
            <Bar
              dataKey="value"
              fill="url(#chartGradient)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  // Try to find numeric fields for the chart
  const firstItem = arrayData[0] as Record<string, unknown>;
  const numericKeys = Object.keys(firstItem).filter((key) => {
    const value = firstItem[key];
    return typeof value === 'number' || (typeof value === 'string' && !isNaN(parseFloat(value)));
  });
  
  const labelKey = Object.keys(firstItem).find(
    (key) => typeof firstItem[key] === 'string' && isNaN(parseFloat(firstItem[key] as string))
  ) || 'name';

  const chartData = arrayData.slice(0, 20).map((item, index) => {
    const record = item as Record<string, unknown>;
    const dataPoint: Record<string, unknown> = {
      name: record[labelKey] || record['symbol'] || record['id'] || `Item ${index + 1}`,
    };
    
    numericKeys.slice(0, 3).forEach((key) => {
      const val = record[key];
      dataPoint[key] = typeof val === 'string' ? parseFloat(val) : val;
    });
    
    return dataPoint;
  });

  const colors = ['hsl(152, 69%, 45%)', 'hsl(38, 92%, 50%)', 'hsl(217, 91%, 60%)'];

  return (
    <div className="h-48">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData}>
          <defs>
            {numericKeys.slice(0, 3).map((_, index) => (
              <linearGradient key={index} id={`gradient${index}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={colors[index]} stopOpacity={0.3} />
                <stop offset="95%" stopColor={colors[index]} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(217, 33%, 20%)" />
          <XAxis
            dataKey="name"
            tick={{ fill: 'hsl(215, 20%, 55%)', fontSize: 9 }}
            axisLine={{ stroke: 'hsl(217, 33%, 20%)' }}
            interval="preserveStartEnd"
            angle={-20}
            textAnchor="end"
            height={40}
          />
          <YAxis
            tick={{ fill: 'hsl(215, 20%, 55%)', fontSize: 10 }}
            axisLine={{ stroke: 'hsl(217, 33%, 20%)' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'hsl(222, 47%, 9%)',
              border: '1px solid hsl(217, 33%, 20%)',
              borderRadius: '8px',
              color: 'hsl(210, 40%, 98%)',
              fontSize: '12px',
            }}
          />
          {numericKeys.slice(0, 2).map((key, index) => (
            <Area
              key={key}
              type="monotone"
              dataKey={key}
              stroke={colors[index]}
              fill={`url(#gradient${index})`}
              strokeWidth={2}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
