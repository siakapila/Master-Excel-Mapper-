import React, { useState } from 'react';
import { Columns, Download, Loader2 } from 'lucide-react';

const ExtractControls = ({ onExtract, isProcessing, isDisabled }) => {
  const [columnsInput, setColumnsInput] = useState('');

  const handleExtract = () => {
    if (columnsInput.trim()) {
      onExtract(columnsInput);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mt-8">
      <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex items-center gap-2">
        <Columns className="w-5 h-5 text-gray-500" />
        <h3 className="font-semibold text-gray-800 text-lg">Extract Columns</h3>
      </div>
      
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-2">
          {/* Input Column */}
          <div className="space-y-4">
            <div>
              <label htmlFor="columnsInput" className="block text-sm font-medium text-gray-900 mb-1">
                Columns to Extract
              </label>
              <p className="text-sm text-gray-500 mb-3">
                Enter comma-separated column numbers (1-indexed) or column names. For example: <code className="text-blue-600 bg-blue-50 px-1 rounded">1, 3, Email, First Name</code>
              </p>
              <textarea
                id="columnsInput"
                rows={3}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm resize-none"
                placeholder="e.g. 1, 4, 7, Phone Number"
                value={columnsInput}
                onChange={(e) => setColumnsInput(e.target.value)}
                disabled={isDisabled}
              />
            </div>
          </div>

          {/* Action Column */}
          <div className="flex flex-col justify-center border-t md:border-t-0 md:border-l border-gray-100 pt-6 md:pt-0 md:pl-8">
            <button
              onClick={handleExtract}
              disabled={isDisabled || !columnsInput.trim() || isProcessing}
              className={`flex items-center justify-center w-full py-4 rounded-xl font-semibold text-lg transition-all shadow-sm ${
                isDisabled || !columnsInput.trim()
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : isProcessing
                    ? 'bg-blue-400 text-white cursor-wait'
                    : 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-md active:transform active:scale-[0.98]'
              }`}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-6 h-6 mr-2 animate-spin" />
                  Extracting...
                </>
              ) : (
                <>
                  <Download className="w-6 h-6 mr-2" />
                  Extract & Download
                </>
              )}
            </button>
            
            {!isDisabled && !columnsInput.trim() && (
              <p className="text-gray-500 text-sm text-center mt-3 font-medium">
                Enter at least one column to proceed.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExtractControls;
