import React, { useState, useEffect, useCallback } from 'react';
import { ArrowRightLeft, FileCheck, AlertCircle, CheckCircle2, ChevronRight, Columns } from 'lucide-react';
import FileUpload from './components/FileUpload';
import FilePreview from './components/FilePreview';
import ColumnMapping from './components/ColumnMapping';
import ProcessControls from './components/ProcessControls';
import ExtractControls from './components/ExtractControls';
import { parseExcelFile, processAndDownloadExcel, extractColumnsAndDownload } from './utils/excelUtils';

function App() {
  const [mode, setMode] = useState('map'); // 'map' or 'extract'
  const [clientFile, setClientFile] = useState(null);
  const [templateFile, setTemplateFile] = useState(null);
  
  const [mappings, setMappings] = useState({}); // { templateCol: clientCol }
  
  const [options, setOptions] = useState({
    hideUnmapped: true,
    limitRows: false,
    rowCount: 100
  });
  
  const [status, setStatus] = useState({ type: '', message: '' });
  const [isProcessing, setIsProcessing] = useState(false);

  // Clear status after 5 seconds if it's a success message
  useEffect(() => {
    if (status.type === 'success') {
      const timer = setTimeout(() => {
        setStatus({ type: '', message: '' });
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [status]);

  const handleClientUpload = async (file) => {
    try {
      const data = await parseExcelFile(file);
      setClientFile(data);
      setStatus({ type: '', message: '' });
    } catch (error) {
      setStatus({ type: 'error', message: `Error parsing client file: ${error.message}` });
    }
  };

  const handleTemplateUpload = async (file) => {
    try {
      const data = await parseExcelFile(file);
      setTemplateFile(data);
      // Reset mappings when template changes
      setMappings({});
      setStatus({ type: '', message: '' });
    } catch (error) {
      setStatus({ type: 'error', message: `Error parsing template file: ${error.message}` });
    }
  };

  const handleMappingChange = useCallback((templateCol, clientCol) => {
    setMappings(prev => ({
      ...prev,
      [templateCol]: clientCol
    }));
  }, []);

  const handleAutoMatch = useCallback(() => {
    if (!clientFile || !templateFile) return;

    const newMappings = { ...mappings };
    let matchCount = 0;

    const clientColsLower = clientFile.columns.map(c => c.toLowerCase());

    templateFile.columns.forEach(tCol => {
      // Don't override manual mappings unless they are empty
      if (!newMappings[tCol]) {
        const tColLower = tCol.toLowerCase();
        const matchIndex = clientColsLower.findIndex(cCol => cCol === tColLower);
        
        if (matchIndex !== -1) {
          newMappings[tCol] = clientFile.columns[matchIndex];
          matchCount++;
        }
      }
    });

    setMappings(newMappings);
    
    if (matchCount > 0) {
      setStatus({ type: 'success', message: `Successfully auto-matched ${matchCount} columns!` });
    } else {
      setStatus({ type: 'info', message: 'No new identical column names found to auto-match.' });
    }
  }, [clientFile, templateFile, mappings]);

  const handleProcess = async () => {
    if (!clientFile || !templateFile) return;
    
    const hasMappedCols = Object.values(mappings).some(v => v && v !== '__skip__');
    if (!hasMappedCols) {
      setStatus({ type: 'error', message: 'Please map at least one column before processing.' });
      return;
    }

    setIsProcessing(true);
    setStatus({ type: '', message: '' });

    try {
      // Small timeout to allow UI to update to processing state
      await new Promise(resolve => setTimeout(resolve, 100));

      const result = await processAndDownloadExcel({
        clientData: clientFile.fullData,
        clientColumns: clientFile.columns,
        templateColumns: templateFile.columns,
        mappings,
        hideUnmapped: options.hideUnmapped,
        rowLimit: options.limitRows ? options.rowCount : null
      });

      setStatus({ 
        type: 'success', 
        message: `✓ ${result.processedRows.toLocaleString()} rows processed and downloaded successfully!` 
      });
    } catch (error) {
      setStatus({ type: 'error', message: `Processing failed: ${error.message}` });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleExtract = async (columnsInput) => {
    if (!clientFile) return;

    setIsProcessing(true);
    setStatus({ type: '', message: '' });

    try {
      // Small timeout to allow UI to update to processing state
      await new Promise(resolve => setTimeout(resolve, 100));

      const result = await extractColumnsAndDownload({
        clientData: clientFile.fullData,
        clientColumns: clientFile.columns,
        columnsInput
      });

      setStatus({ 
        type: 'success', 
        message: `✓ Extracted ${result.extractedColumnsCount} columns across ${result.processedRows.toLocaleString()} rows successfully!` 
      });
    } catch (error) {
      setStatus({ type: 'error', message: `Extraction failed: ${error.message}` });
    } finally {
      setIsProcessing(false);
    }
  };

  const hasBothFiles = !!clientFile && !!templateFile;
  const hasMappedColumns = Object.values(mappings).some(v => v && v !== '__skip__');

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900 font-sans pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 text-white p-2 rounded-lg">
              <ArrowRightLeft className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Excel Data Tools</h1>
              <p className="text-sm text-gray-500 hidden sm:block">Map, merge, or extract your spreadsheet data</p>
            </div>
          </div>
          
          {/* Mode Switcher */}
          <div className="flex bg-gray-100 p-1 rounded-lg border border-gray-200">
            <button
              onClick={() => { setMode('map'); setStatus({ type: '', message: '' }); }}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                mode === 'map' 
                  ? 'bg-white text-blue-600 shadow-sm border border-gray-200' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <span className="hidden sm:inline">Merge with Template</span>
              <span className="sm:hidden">Merge</span>
            </button>
            <button
              onClick={() => { setMode('extract'); setStatus({ type: '', message: '' }); }}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors flex items-center gap-1.5 ${
                mode === 'extract' 
                  ? 'bg-white text-blue-600 shadow-sm border border-gray-200' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Columns className="w-4 h-4" />
              <span className="hidden sm:inline">Extract Columns</span>
              <span className="sm:hidden">Extract</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        
        {/* Status Message */}
        {status.message && (
          <div className={`p-4 rounded-xl flex items-start gap-3 shadow-sm border ${
            status.type === 'error' ? 'bg-red-50 border-red-200 text-red-800' : 
            status.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 
            'bg-blue-50 border-blue-200 text-blue-800'
          }`}>
            {status.type === 'error' ? <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" /> : 
             status.type === 'success' ? <CheckCircle2 className="w-5 h-5 mt-0.5 flex-shrink-0" /> :
             <FileCheck className="w-5 h-5 mt-0.5 flex-shrink-0" />}
            <div className="font-medium">{status.message}</div>
          </div>
        )}

        {/* MODE: MAP TO TEMPLATE */}
        {mode === 'map' && (
          <>
            {/* STEP 1: Upload Files */}
            <section>
              <div className="flex items-center gap-2 mb-6">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold text-sm">1</div>
                <h2 className="text-2xl font-semibold text-gray-800">Upload Files</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative">
                <FileUpload 
                  title="Client's Data File" 
                  fileData={clientFile} 
                  onFileUpload={handleClientUpload}
                  onClear={() => setClientFile(null)}
                />
                <div className="hidden md:flex items-center justify-center absolute left-1/2 transform -translate-x-1/2 mt-16 text-gray-300 z-0">
                  <ChevronRight className="w-12 h-12 bg-gray-100 rounded-full" />
                </div>
                <div className="z-10 relative">
                  <FileUpload 
                    title="Your Template File" 
                    fileData={templateFile} 
                    onFileUpload={handleTemplateUpload}
                    onClear={() => setTemplateFile(null)}
                  />
                </div>
              </div>
            </section>

            {/* STEP 2: Preview Data */}
            {hasBothFiles && (
              <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center gap-2 mb-6">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold text-sm">2</div>
                  <h2 className="text-2xl font-semibold text-gray-800">Preview Data</h2>
                </div>
                
                <div className="space-y-6">
                  <FilePreview title="Client Data" data={clientFile} />
                  <FilePreview title="Template Format" data={templateFile} />
                </div>
              </section>
            )}

            {/* STEP 3 & 4: Map & Process */}
            {hasBothFiles && (
              <section className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-150">
                <div className="flex items-center gap-2 mb-6">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold text-sm">3</div>
                  <h2 className="text-2xl font-semibold text-gray-800">Configure & Process</h2>
                </div>

                <ColumnMapping 
                  templateColumns={templateFile.columns}
                  clientColumns={clientFile.columns}
                  mappings={mappings}
                  onMappingChange={handleMappingChange}
                  onAutoMatch={handleAutoMatch}
                />

                <ProcessControls 
                  options={options}
                  onOptionsChange={setOptions}
                  onProcess={handleProcess}
                  isProcessing={isProcessing}
                  isDisabled={!hasBothFiles}
                  hasMappedColumns={hasMappedColumns}
                />
              </section>
            )}
          </>
        )}

        {/* MODE: EXTRACT COLUMNS */}
        {mode === 'extract' && (
          <>
            {/* STEP 1: Upload File */}
            <section>
              <div className="flex items-center gap-2 mb-6">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold text-sm">1</div>
                <h2 className="text-2xl font-semibold text-gray-800">Upload Data File</h2>
              </div>
              
              <div className="max-w-2xl">
                <FileUpload 
                  title="Source Data File" 
                  fileData={clientFile} 
                  onFileUpload={handleClientUpload}
                  onClear={() => setClientFile(null)}
                />
              </div>
            </section>

            {/* STEP 2: Preview & Extract */}
            {clientFile && (
              <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center gap-2 mb-6">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold text-sm">2</div>
                  <h2 className="text-2xl font-semibold text-gray-800">Extract Columns</h2>
                </div>
                
                <div className="space-y-6">
                  <FilePreview title="Source Data" data={clientFile} />
                  
                  <ExtractControls 
                    onExtract={handleExtract}
                    isProcessing={isProcessing}
                    isDisabled={!clientFile}
                  />
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
