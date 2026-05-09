import React from 'react';
import { Wand2, ArrowRight, CheckCircle2, Circle, XCircle } from 'lucide-react';

const ColumnMapping = ({ templateColumns, clientColumns, mappings, onMappingChange, onAutoMatch }) => {
  // Count mapped columns (excluding skipped)
  const mappedCount = Object.values(mappings).filter(val => val && val !== '__skip__').length;
  const skippedCount = Object.values(mappings).filter(val => val === '__skip__').length;
  const unmappedCount = templateColumns.length - mappedCount - skippedCount;

  return (
    <div className="flex flex-col w-full bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h3 className="font-semibold text-gray-800 text-lg">Map Columns</h3>
          <p className="text-sm text-gray-500 mt-1">Match columns from your client file to the template</p>
        </div>
        
        <button
          onClick={onAutoMatch}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors font-medium text-sm border border-blue-200 shadow-sm"
        >
          <Wand2 className="w-4 h-4" />
          Auto-Match Columns
        </button>
      </div>

      <div className="px-6 py-3 flex gap-6 text-sm bg-white border-b border-gray-100">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-green-500" />
          <span className="text-gray-600"><strong className="text-gray-900">{mappedCount}</strong> Mapped</span>
        </div>
        <div className="flex items-center gap-2">
          <Circle className="w-4 h-4 text-gray-300" />
          <span className="text-gray-600"><strong className="text-gray-900">{unmappedCount}</strong> Unmapped</span>
        </div>
        <div className="flex items-center gap-2">
          <XCircle className="w-4 h-4 text-red-400" />
          <span className="text-gray-600"><strong className="text-gray-900">{skippedCount}</strong> Skipped</span>
        </div>
      </div>

      <div className="p-6 max-h-[500px] overflow-y-auto bg-gray-50/30">
        <div className="grid gap-4">
          {templateColumns.map((templateCol, idx) => {
            const mappedValue = mappings[templateCol] || '';
            const isMapped = mappedValue && mappedValue !== '__skip__';
            const isSkipped = mappedValue === '__skip__';
            
            return (
              <div 
                key={`mapping-${idx}`} 
                className={`flex flex-col md:flex-row md:items-center gap-3 p-4 rounded-xl border transition-all ${
                  isMapped 
                    ? 'bg-green-50/30 border-green-200' 
                    : isSkipped 
                      ? 'bg-red-50/30 border-red-200 opacity-75' 
                      : 'bg-white border-gray-200 hover:border-blue-300 shadow-sm'
                }`}
              >
                {/* Status indicator */}
                <div className="hidden md:flex flex-shrink-0 w-6 justify-center">
                  {isMapped ? (
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                  ) : isSkipped ? (
                    <XCircle className="w-5 h-5 text-red-400" />
                  ) : (
                    <Circle className="w-5 h-5 text-gray-300" />
                  )}
                </div>

                {/* Template Column */}
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wider">Template Column</div>
                  <div className="font-medium text-gray-900 truncate bg-gray-100/50 px-3 py-2 rounded border border-gray-200" title={templateCol}>
                    {templateCol}
                  </div>
                </div>

                {/* Arrow */}
                <div className="hidden md:flex flex-shrink-0 items-center justify-center w-10 text-gray-400">
                  <ArrowRight className="w-5 h-5" />
                </div>

                {/* Client Column Dropdown */}
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wider">Client Column</div>
                  <select
                    value={mappedValue}
                    onChange={(e) => onMappingChange(templateCol, e.target.value)}
                    className={`w-full px-3 py-2 rounded border focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm transition-colors ${
                      isMapped 
                        ? 'bg-white border-green-300 text-green-800' 
                        : isSkipped
                          ? 'bg-white border-red-300 text-red-700'
                          : 'bg-white border-gray-300 text-gray-700'
                    }`}
                  >
                    <option value="" disabled>-- Select a column --</option>
                    <option value="__skip__" className="text-red-500 font-medium">❌ Skip this column</option>
                    <optgroup label="Client Columns">
                      {clientColumns.map((clientCol, cIdx) => (
                        <option key={`client-col-${cIdx}`} value={clientCol}>
                          {clientCol}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ColumnMapping;
