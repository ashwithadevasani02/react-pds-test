interface ChartDataTableProps {
  caption: string;
  headers: [string, string];
  rows: [string, string][];
}

/**
 * Charts are hard to read with a screen reader (or when colours are hard to
 * tell apart), so every chart offers the same numbers as a plain table.
 */
export function ChartDataTable({ caption, headers, rows }: ChartDataTableProps) {
  return (
    <details className="mt-3 text-sm">
      <summary className="cursor-pointer text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
        View as table
      </summary>
      <div className="mt-2 max-h-60 overflow-auto">
        <table className="w-full text-left">
          <caption className="sr-only">{caption}</caption>
          <thead className="text-xs text-gray-500 uppercase dark:text-gray-400">
            <tr>
              <th scope="col" className="py-1 pr-4 font-medium">
                {headers[0]}
              </th>
              <th scope="col" className="py-1 text-right font-medium">
                {headers[1]}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, value]) => (
              <tr key={label} className="border-t border-gray-100 dark:border-gray-800">
                <td className="py-1 pr-4">{label}</td>
                <td className="py-1 text-right tabular-nums">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
