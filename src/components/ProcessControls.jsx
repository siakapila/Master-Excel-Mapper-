import React from 'react';
import { Download, Settings, Loader2 } from 'lucide-react';

const ProcessControls = ({ 
  options, 
  onOptionsChange, 
  onProcess, 
  isProcessing, 
  isDisabled,
  hasMappedColumns
}) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mt-8">
      <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex items-center gap-2">
        <Settings className="w-5 h-5 text-gray-500" />
        <h3 className="font-semibold text-gray-800 text-lg">Processing Options</h3>
      </div>
      
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* Options Column */}
          <div className="space-y-4">
            <label className="flex items-start gap-3 cursor-pointer group">
              <div className="relative flex items-center mt-1">
                <input
                  type="checkbox"
                  className="w-5 h-5 border-2 border-gray-300 rounded text-blue-600 focus:ring-blue-500 transition-colors"
                  checked={options.hideUnmapped}
                  onChange={(e) => onOptionsChange({ ...options, hideUnmapped: e.target.checked })}
                />
              </div>
              <div>
                <div className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                  Include only mapped columns
                </div>
                <div className="text-sm text-gray-500 mt-0.5">
                  Hide columns that are left unmapped or marked as skipped in the final output.
                </div>
              </div>
            </label>

            <label className="flex items-start gap-3 cursor-pointer group">
              <div className="relative flex items-center mt-1">
                <input
                  type="checkbox"
                  className="w-5 h-5 border-2 border-gray-300 rounded text-blue-600 focus:ring-blue-500 transition-colors"
                  checked={options.limitRows}
                  onChange={(e) => onOptionsChange({ ...options, limitRows: e.target.checked })}
                />
              </div>
              <div>
                <div className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                  Limit number of rows
                </div>
                <div className="text-sm text-gray-500 mt-0.5 mb-2">
                  Process only a specific number of rows instead of the entire file.
                </div>
                
                {options.limitRows && (
                  <div className="flex items-center gap-2 mt-2">
                    <input
                      type="number"
                      min="1"
                      className="w-24 px-3 py-1.5 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={options.rowCount || 100}
                      onChange={(e) => onOptionsChange({ ...options, rowCount: parseInt(e.target.value) || 1 })}
                    />
                    <span className="text-sm text-gray-600">rows</span>
                  </div>
                )}
              </div>
            </label>
          </div>

          {/* Action Column */}
          <div className="flex flex-col justify-center border-t md:border-t-0 md:border-l border-gray-100 pt-6 md:pt-0 md:pl-8">
            <button
              onClick={onProcess}
              disabled={isDisabled || !hasMappedColumns || isProcessing}
              className={`flex items-center justify-center w-full py-4 rounded-xl font-semibold text-lg transition-all shadow-sm ${
                isDisabled || !hasMappedColumns
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : isProcessing
                    ? 'bg-blue-400 text-white cursor-wait'
                    : 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-md active:transform active:scale-[0.98]'
              }`}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-6 h-6 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Download className="w-6 h-6 mr-2" />
                  Process & Download
                </>
              )}
            </button>
            
            {!isDisabled && !hasMappedColumns && (
              <p className="text-red-500 text-sm text-center mt-3 font-medium">
                Please map at least one column to continue.
              </p>
            )}
            {isDisabled && (
              <p className="text-gray-500 text-sm text-center mt-3">
                Upload both files to enable processing.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProcessControls;
