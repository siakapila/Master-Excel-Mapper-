import * as XLSX from 'xlsx';

/**
 * Parses an Excel file and returns metadata and the first 5 rows for preview.
 * @param {File} file 
 * @returns {Promise<{name: string, size: string, totalRows: number, columns: string[], previewData: any[]}>}
 */
export const parseExcelFile = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        
        // Get the first worksheet
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // Convert to JSON with headers
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
        
        if (jsonData.length === 0) {
          throw new Error("The Excel file is empty.");
        }

        // The first row is the columns
        const columns = jsonData[0].map(col => String(col).trim());
        const rowData = jsonData.slice(1);
        
        // Format size
        const sizeInKb = (file.size / 1024).toFixed(2);
        const sizeStr = sizeInKb > 1024 ? `${(sizeInKb / 1024).toFixed(2)} MB` : `${sizeInKb} KB`;

        resolve({
          name: file.name,
          size: sizeStr,
          totalRows: rowData.length,
          columns: columns,
          previewData: rowData.slice(0, 5), // Only first 5 rows for preview
          fullData: rowData, // Keep full data for later processing
          rawHeaders: jsonData[0]
        });

      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = (error) => {
      reject(error);
    };

    reader.readAsBinaryString(file);
  });
};

/**
 * Processes the merged data and triggers a download of the result.
 * @param {Object} params
 * @param {any[]} params.clientData
 * @param {string[]} params.clientColumns
 * @param {string[]} params.templateColumns
 * @param {Record<string, string>} params.mappings
 * @param {boolean} params.hideUnmapped
 * @param {number|null} params.rowLimit
 */
export const processAndDownloadExcel = ({
  clientData,
  clientColumns,
  templateColumns,
  mappings,
  hideUnmapped,
  rowLimit
}) => {
  return new Promise((resolve, reject) => {
    try {
      // Determine which columns to include in the output
      const finalColumns = hideUnmapped 
        ? templateColumns.filter(tc => mappings[tc] && mappings[tc] !== '__skip__')
        : templateColumns;

      // Filter rows based on rowLimit
      const dataToProcess = rowLimit ? clientData.slice(0, rowLimit) : clientData;

      // Construct the final data
      const finalData = dataToProcess.map(clientRow => {
        const newRow = {};
        
        finalColumns.forEach(templateCol => {
          const mappedClientCol = mappings[templateCol];
          if (mappedClientCol && mappedClientCol !== '__skip__') {
            const clientColIndex = clientColumns.indexOf(mappedClientCol);
            newRow[templateCol] = clientColIndex !== -1 ? clientRow[clientColIndex] : '';
          } else {
            newRow[templateCol] = ''; // Empty string for unmapped/skipped
          }
        });

        return newRow;
      });

      // Create Worksheet
      const worksheet = XLSX.utils.json_to_sheet(finalData, { header: finalColumns });
      
      // Create Workbook
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Merged Data");

      // Generate File Name
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const fileName = `Merged_${timestamp}.xlsx`;

      // Download
      XLSX.writeFile(workbook, fileName);

      resolve({ processedRows: finalData.length });
    } catch (error) {
      reject(error);
    }
  });
};

/**
 * Extracts specific columns from the client data based on numbers (1-indexed) or names,
 * and triggers a download of the result.
 * @param {Object} params
 * @param {any[]} params.clientData
 * @param {string[]} params.clientColumns
 * @param {string} params.columnsInput - Comma separated string of column numbers or names
 */
export const extractColumnsAndDownload = ({
  clientData,
  clientColumns,
  columnsInput
}) => {
  return new Promise((resolve, reject) => {
    try {
      if (!columnsInput || !columnsInput.trim()) {
        throw new Error("No columns specified.");
      }

      // Parse the input: split by comma, trim whitespace
      const requestedItems = columnsInput.split(',').map(item => item.trim()).filter(Boolean);
      
      // Resolve each requested item to an actual column index and name
      const targetColumns = []; // Array of { index, name }
      
      const clientColsLower = clientColumns.map(c => c.toLowerCase());

      requestedItems.forEach(item => {
        // Check if item is a number (1-indexed)
        const num = Number(item);
        if (!isNaN(num) && num > 0) {
          const index = num - 1; // Convert to 0-indexed
          if (index < clientColumns.length) {
            targetColumns.push({ index, name: clientColumns[index] });
          } else {
            throw new Error(`Column number ${num} is out of bounds. The file has ${clientColumns.length} columns.`);
          }
        } else {
          // It's a string name
          const itemLower = item.toLowerCase();
          const matchIndex = clientColsLower.indexOf(itemLower);
          
          if (matchIndex !== -1) {
            targetColumns.push({ index: matchIndex, name: clientColumns[matchIndex] });
          } else {
            throw new Error(`Column name "${item}" was not found in the file.`);
          }
        }
      });

      if (targetColumns.length === 0) {
        throw new Error("No valid columns were found based on your input.");
      }

      // Deduplicate target columns just in case
      const uniqueTargetsMap = new Map();
      targetColumns.forEach(tc => {
        if (!uniqueTargetsMap.has(tc.name)) {
          uniqueTargetsMap.set(tc.name, tc);
        }
      });
      const finalTargetColumns = Array.from(uniqueTargetsMap.values());
      const finalHeaderNames = finalTargetColumns.map(tc => tc.name);

      // Construct final data
      const finalData = clientData.map(clientRow => {
        const newRow = {};
        finalTargetColumns.forEach(tc => {
          newRow[tc.name] = clientRow[tc.index] !== undefined ? clientRow[tc.index] : '';
        });
        return newRow;
      });

      // Create Worksheet
      const worksheet = XLSX.utils.json_to_sheet(finalData, { header: finalHeaderNames });
      
      // Create Workbook
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Extracted Data");

      // Generate File Name
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const fileName = `Extracted_${timestamp}.xlsx`;

      // Download
      XLSX.writeFile(workbook, fileName);

      resolve({ 
        processedRows: finalData.length,
        extractedColumnsCount: finalTargetColumns.length 
      });
    } catch (error) {
      reject(error);
    }
  });
};
