export const exportToCSV = (data, filename = 'export.csv') => {
  if (!data || !data.length) {
    console.warn('No data to export');
    return;
  }

  // Get headers from first object keys
  const getHeaders = (obj) => {
    return Object.keys(obj)
      .filter(key => typeof obj[key] !== 'object' && typeof obj[key] !== 'function') // Ignore nested objects and functions
      .join(',');
  };

  // Convert row to CSV string
  const getRow = (obj) => {
    return Object.keys(obj)
      .filter(key => typeof obj[key] !== 'object' && typeof obj[key] !== 'function')
      .map(key => {
        let value = obj[key] === null || obj[key] === undefined ? '' : String(obj[key]);
        // Escape quotes and wrap in quotes if contains comma
        if (value.includes(',') || value.includes('"') || value.includes('\n')) {
          value = `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      })
      .join(',');
  };

  const headers = getHeaders(data[0]);
  const rows = data.map(getRow).join('\n');
  const csvContent = `${headers}\n${rows}`;

  // Create a Blob with UTF-8 BOM so Excel opens it with proper encoding for Arabic chars
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  
  // Create download link
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.setAttribute('download', filename);
  document.body.appendChild(a);
  a.click();
  
  // Cleanup
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const handlePrint = () => {
  window.print();
};
