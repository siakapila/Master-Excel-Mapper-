import React from 'react';

const FilePreview = ({ title, data }) => {
  if (!data || !data.columns || !data.previewData) return null;

  return (
    <div className="flex flex-col w-full bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
      <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex justify-between items-center">
        <h3 className="font-medium text-gray-800">{title} Preview</h3>
        <span className="text-xs font-medium text-gray-500 bg-white px-2 py-1 rounded shadow-sm border border-gray-100">
          Showing 5 of {data.totalRows.toLocaleString()} rows
        </span>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-blue-50/50 sticky top-0">
            <tr>
              {data.columns.map((col, idx) => (
                <th 
                  key={`header-${idx}`} 
                  className="px-4 py-3 font-semibold text-gray-700 border-b border-r border-gray-200 last:border-r-0 max-w-[200px] truncate"
                  title={col}
                >
                  {col || `Column ${idx + 1}`}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {data.previewData.length > 0 ? (
              data.previewData.map((row, rowIdx) => (
                <tr key={`row-${rowIdx}`} className="hover:bg-gray-50/50">
                  {data.columns.map((col, colIdx) => (
                    <td 
                      key={`cell-${rowIdx}-${colIdx}`} 
                      className="px-4 py-2 text-gray-600 border-r border-gray-200 last:border-r-0 max-w-[200px] truncate"
                      title={row[colIdx]}
                    >
                      {row[colIdx] !== undefined && row[colIdx] !== null ? String(row[colIdx]) : ''}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={data.columns.length} className="px-4 py-8 text-center text-gray-500 italic">
                  No data available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default FilePreview;
