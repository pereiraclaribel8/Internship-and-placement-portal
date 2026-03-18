import React, { useMemo, useState } from 'react';
import { FileText, Download, Filter, Calendar, FileSpreadsheet, LineChart, Users, Briefcase, UserCog } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const REPORTS = [
  { id: 1, title: 'Students Report', type: 'Students', reportType: 'students', icon: Users, iconColor: 'text-red-500' },
  { id: 2, title: 'Progressions Report', type: 'Progression', reportType: 'progressions', icon: LineChart, iconColor: 'text-blue-500' },
  { id: 3, title: 'Internships Report', type: 'Internship', reportType: 'internships', icon: Briefcase, iconColor: 'text-green-500' },
  { id: 4, title: 'Campus Drive Applications Report', type: 'Campus Drive', reportType: 'campus-drive-applications', icon: FileText, iconColor: 'text-yellow-500' },
  { id: 5, title: 'Staff Report', type: 'Staff', reportType: 'staff', icon: UserCog, iconColor: 'text-purple-500' }
];

const formatTimestampSlug = (dateObj = new Date()) => {
  const pad = (num) => String(num).padStart(2, '0');
  return `${dateObj.getFullYear()}${pad(dateObj.getMonth() + 1)}${pad(dateObj.getDate())}_${pad(dateObj.getHours())}${pad(dateObj.getMinutes())}${pad(dateObj.getSeconds())}`;
};

const extractFilenameFromHeader = (contentDisposition) => {
  if (!contentDisposition) return '';
  const match = contentDisposition.match(/filename\*?=(?:UTF-8''|")?([^\";]+)/i);
  return match ? decodeURIComponent(match[1].replace(/"/g, '').trim()) : '';
};

const AdminReports = () => {
  const [selectedType, setSelectedType] = useState('All Types');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [exportingAll, setExportingAll] = useState(false);
  const [downloadingReport, setDownloadingReport] = useState('');
  const [exporting, setExporting] = useState(false);

  const reportsWithDate = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return REPORTS.map((report) => ({ ...report, date: today }));
  }, []);

  const filteredReports = useMemo(() => {
    return reportsWithDate.filter((report) => {
      const typeMatch = selectedType === 'All Types' || report.type === selectedType;
      const startMatch = !startDate || report.date >= startDate;
      const endMatch = !endDate || report.date <= endDate;
      return typeMatch && startMatch && endMatch;
    });
  }, [reportsWithDate, selectedType, startDate, endDate]);

  const exportToExcel = async (reportType) => {
    setExporting(true);
    try {
      const response = await fetch(`http://127.0.0.1:5000/api/export/${reportType}/excel`);
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || `Failed with status ${response.status}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;

      const serverFilename = extractFilenameFromHeader(response.headers.get('Content-Disposition'));
      const fallbackFilename = `${reportType}_report_${formatTimestampSlug()}.xlsx`;
      a.download = serverFilename || fallbackFilename;

      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Excel export error:', error);
      alert(`Unable to export ${reportType} Excel report. ${error.message || 'Please try again.'}`);
    } finally {
      setExporting(false);
    }
  };

  const exportToPDF = async (reportType) => {
    setExporting(true);
    try {
      const response = await fetch(`http://127.0.0.1:5000/api/export/${reportType}/pdf`);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || `Failed with status ${response.status}`);
      }

      const doc = new jsPDF();
      const title = result.title || `${reportType.charAt(0).toUpperCase() + reportType.slice(1)} Report`;
      const generatedAt = result.generated_at ? new Date(result.generated_at) : new Date();
      const timestampSlug = formatTimestampSlug(generatedAt);

      doc.setFontSize(18);
      doc.text(title, 14, 22);
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`Generated on: ${generatedAt.toLocaleString()}`, 14, 30);

      const data = result.data || [];
      const headers = data.length > 0 ? Object.keys(data[0]) : [];
      const rows = data.map((item) => Object.values(item));

      if (headers.length > 0 && rows.length > 0) {
        autoTable(doc, {
          head: [headers],
          body: rows,
          startY: 40,
          styles: { fontSize: 8 },
          headStyles: { fillColor: [220, 53, 69] }
        });
      } else {
        doc.setFontSize(12);
        doc.setTextColor(100);
        doc.text('No data available', 14, 50);
      }

      doc.save(`${reportType}_report_${timestampSlug}.pdf`);
    } catch (error) {
      console.error('PDF export error:', error);
      alert(`Unable to export ${reportType} PDF report. ${error.message || 'Please try again.'}`);
    } finally {
      setExporting(false);
    }
  };

  const downloadExcelReport = async (report) => {
    setDownloadingReport(report.reportType);
    try {
      await exportToExcel(report.reportType);
    } catch (error) {
      console.error('Download error:', error);
      alert(`Unable to download ${report.title}. ${error.message || 'Please try again.'}`);
    } finally {
      setDownloadingReport('');
    }
  };

  const exportAllReports = async () => {
    if (filteredReports.length === 0) {
      alert('No reports match the selected filters.');
      return;
    }

    setExportingAll(true);
    for (const report of filteredReports) {
      await downloadExcelReport(report);
    }
    setExportingAll(false);
  };

  return (
    <div className="w-full max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Reports</h1>
        <p className="text-slate-400">Generate student, progression, internship, campus drive applications, and staff reports</p>
      </div>

      <div className="bg-slate-800/40 rounded-2xl border border-slate-700 overflow-hidden shadow-2xl mb-8">
        <div className="p-6 border-b border-slate-700 flex justify-between items-center bg-slate-800/20">
          <h3 className="font-bold text-white text-lg">Report Generation</h3>
          <span className="text-slate-500 text-sm">Download reports in Excel or PDF</span>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {REPORTS.map((report) => {
            const Icon = report.icon;
            return (
              <div key={report.id} className="bg-slate-900/30 p-6 rounded-xl border border-slate-700">
                <div className="flex items-center gap-3 mb-4">
                  <Icon className={report.iconColor} size={24} />
                  <h4 className="text-white font-semibold">{report.title}</h4>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => exportToExcel(report.reportType)}
                    disabled={exporting}
                    className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-green-600/50 text-white px-4 py-2 rounded-lg transition-colors text-sm"
                  >
                    <FileSpreadsheet size={16} />
                    Excel
                  </button>
                  <button
                    onClick={() => exportToPDF(report.reportType)}
                    disabled={exporting}
                    className="flex items-center gap-2 bg-red-600 hover:bg-red-700 disabled:bg-red-600/50 text-white px-4 py-2 rounded-lg transition-colors text-sm"
                  >
                    <FileText size={16} />
                    PDF
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="p-6 bg-white rounded-xl">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Report Downloads</h1>
          <button
            onClick={exportAllReports}
            disabled={exportingAll}
            className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:bg-red-300 transition-colors"
          >
            <Download size={18} />
            {exportingAll ? 'Exporting...' : 'Export All'}
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <Filter size={18} className="text-gray-500" />
              <span className="text-sm font-medium text-gray-700">Filter by:</span>
            </div>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              <option>All Types</option>
              <option>Students</option>
              <option>Progression</option>
              <option>Internship</option>
              <option>Campus Drive</option>
              <option>Staff</option>
            </select>
            <div className="flex items-center gap-2 ml-auto">
              <Calendar size={18} className="text-gray-500" />
              <span className="text-sm text-gray-500">Date Range</span>
            </div>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <span className="text-gray-400">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Report Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date Generated</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredReports.map((report) => (
                <tr key={report.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <FileText size={18} className="text-red-500" />
                      <span className="text-sm font-medium text-gray-900">{report.title}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                      {report.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{report.date}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => downloadExcelReport(report)}
                      disabled={downloadingReport === report.reportType}
                      className="text-red-500 hover:text-red-700 disabled:text-red-300 text-sm font-medium"
                    >
                      {downloadingReport === report.reportType ? 'Downloading...' : 'Download'}
                    </button>
                  </td>
                </tr>
              ))}
              {filteredReports.length === 0 && (
                <tr>
                  <td colSpan="4" className="px-6 py-6 text-center text-sm text-gray-500">
                    No reports found for selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminReports;
