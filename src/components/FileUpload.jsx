import React, { useCallback, useState } from 'react';
import { UploadCloud, FileSpreadsheet, X, AlertCircle } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const FileUpload = ({ title, onFileUpload, onClear, fileData, accept = ".xlsx, .xls, .csv" }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragging(true);
    } else if (e.type === "dragleave") {
      setIsDragging(false);
    }
  }, []);

  const validateAndProcessFile = (file) => {
    setError('');
    if (!file) return;

    // Simple validation based on extension
    const validExtensions = accept.split(',').map(ext => ext.trim().toLowerCase());
    const fileExt = '.' + file.name.split('.').pop().toLowerCase();
    
    if (!validExtensions.includes(fileExt)) {
      setError(`Invalid file format. Please upload ${accept}`);
      return;
    }

    onFileUpload(file);
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndProcessFile(e.dataTransfer.files[0]);
    }
  }, [onFileUpload, accept]);

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndProcessFile(e.target.files[0]);
    }
  };

  return (
    <div className="flex flex-col w-full">
      <h3 className="text-lg font-medium text-gray-800 mb-3">{title}</h3>
      
      {!fileData ? (
        <div
          className={cn(
            "relative flex flex-col items-center justify-center w-full h-48 rounded-xl border-2 border-dashed transition-all duration-200",
            isDragging 
              ? "border-blue-500 bg-blue-50" 
              : "border-gray-300 bg-gray-50 hover:bg-gray-100 hover:border-blue-400"
          )}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            type="file"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            onChange={handleChange}
            accept={accept}
          />
          <UploadCloud className={cn("w-10 h-10 mb-3", isDragging ? "text-blue-500" : "text-gray-400")} />
          <p className="mb-2 text-sm text-gray-600">
            <span className="font-semibold text-blue-600">Click to upload</span> or drag and drop
          </p>
          <p className="text-xs text-gray-500">Excel files ({accept})</p>
          
          {error && (
            <div className="absolute bottom-2 left-0 right-0 flex items-center justify-center text-red-500 text-xs font-medium">
              <AlertCircle className="w-3 h-3 mr-1" />
              {error}
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col w-full p-4 bg-white border border-green-200 rounded-xl shadow-sm relative">
          <button 
            onClick={onClear}
            className="absolute top-3 right-3 text-gray-400 hover:text-red-500 transition-colors"
            title="Remove file"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="flex items-center mb-3">
            <div className="p-2 bg-green-100 rounded-lg mr-3">
              <FileSpreadsheet className="w-6 h-6 text-green-600" />
            </div>
            <div className="overflow-hidden">
              <h4 className="font-medium text-gray-900 truncate pr-6">{fileData.name}</h4>
              <p className="text-xs text-gray-500">{fileData.size}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-2 mt-2 pt-3 border-t border-gray-100">
            <div className="bg-gray-50 p-2 rounded text-center">
              <p className="text-xs text-gray-500 mb-0.5">Rows</p>
              <p className="font-semibold text-gray-800">{fileData.totalRows.toLocaleString()}</p>
            </div>
            <div className="bg-gray-50 p-2 rounded text-center">
              <p className="text-xs text-gray-500 mb-0.5">Columns</p>
              <p className="font-semibold text-gray-800">{fileData.columns.length}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
