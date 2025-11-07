import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';

const UniversityResultViewer = () => {
  const [darkMode, setDarkMode] = useState(true);
  const [selectedSemester, setSelectedSemester] = useState('1-1');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('gpa-desc');
  const [viewMode, setViewMode] = useState('grid'); // 'grid', 'table', or 'leaderboard'
  const [selectedStudent, setSelectedStudent] = useState(null);
  
  // PRE-LOADED DATA FOR EACH SEMESTER
  // Replace this with your actual student data
  const semesterData = {
    '1-1': [
      { registration: '2021-1-60-001', name: 'Abdullah Al Mahmud', gpa: 3.85 },
      { registration: '2021-1-60-002', name: 'Fatima Rahman', gpa: 3.92 },
      { registration: '2021-1-60-003', name: 'Mohammad Hassan', gpa: 3.67 },
      { registration: '2021-1-60-004', name: 'Ayesha Siddique', gpa: 3.78 },
      { registration: '2021-1-60-005', name: 'Karim Ahmed', gpa: 3.45 },
      // Add more students here...
    ],
    '1-2': [
      { registration: '2021-1-60-001', name: 'Abdullah Al Mahmud', gpa: 3.90 },
      { registration: '2021-1-60-002', name: 'Fatima Rahman', gpa: 3.95 },
      { registration: '2021-1-60-003', name: 'Mohammad Hassan', gpa: 3.70 },
      // Add more students here...
    ],
    '2-1': [
      // Add student data for 2-1 semester
    ],
    '2-2': [
      // Add student data for 2-2 semester
    ],
    '3-1': [
      // Add student data for 3-1 semester
    ],
    '3-2': [
      // Add student data for 3-2 semester
    ],
    '4-1': [
      // Add student data for 4-1 semester
    ],
    '4-2': [
      // Add student data for 4-2 semester
    ]
  };
  
  // Load students from pre-loaded data based on selected semester
  const students = (semesterData[selectedSemester] || []).map((student, index) => ({
    id: index + 1,
    ...student,
    semester: selectedSemester
  }));
  
  const semesters = [
    { id: '1-1', name: '1st Year - 1st Term', year: 1, term: 1 },
    { id: '1-2', name: '1st Year - 2nd Term', year: 1, term: 2 },
    { id: '2-1', name: '2nd Year - 1st Term', year: 2, term: 1 },
    { id: '2-2', name: '2nd Year - 2nd Term', year: 2, term: 2 },
    { id: '3-1', name: '3rd Year - 1st Term', year: 3, term: 1 },
    { id: '3-2', name: '3rd Year - 2nd Term', year: 3, term: 2 },
    { id: '4-1', name: '4th Year - 1st Term', year: 4, term: 1 },
    { id: '4-2', name: '4th Year - 2nd Term', year: 4, term: 2 }
  ];
  
  // Handle semester change
  const handleSemesterChange = (semesterId) => {
    setSelectedSemester(semesterId);
    setSearchQuery(''); // Reset search when changing semester
    setSelectedStudent(null); // Close any open student detail
  };
  
  // Handle file upload (for development/updating)
  // This function can be used to generate the data structure from Excel
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
      
      // Skip header row and process data
      const processedStudents = jsonData.slice(1)
        .filter(row => row[0] && row[1] && row[2]) // Filter out empty rows
        .map((row) => ({
          registration: String(row[0]).trim(),
          name: String(row[1]).trim(),
          gpa: parseFloat(row[2]) || 0
        }));
      
      // Log the data in the format needed for semesterData
      console.log(`'${selectedSemester}': ${JSON.stringify(processedStudents, null, 2)},`);
      alert(`Data logged to console! Copy it and paste into semesterData object for '${selectedSemester}'`);
    } catch (error) {
      alert('Error reading file. Please make sure it\'s a valid Excel file.');
      console.error(error);
    }
  };
  
  // Get grade and color based on GPA
  const getGradeInfo = (gpa) => {
    if (gpa === 4.00) return { grade: 'A+', color: 'text-emerald-400', bg: 'bg-emerald-500/20', border: 'border-emerald-500' };
    if (gpa >= 3.75) return { grade: 'A', color: 'text-green-400', bg: 'bg-green-500/20', border: 'border-green-500' };
    if (gpa >= 3.50) return { grade: 'A-', color: 'text-lime-400', bg: 'bg-lime-500/20', border: 'border-lime-500' };
    if (gpa >= 3.25) return { grade: 'B+', color: 'text-blue-400', bg: 'bg-blue-500/20', border: 'border-blue-500' };
    if (gpa >= 3.00) return { grade: 'B', color: 'text-cyan-400', bg: 'bg-cyan-500/20', border: 'border-cyan-500' };
    if (gpa >= 2.75) return { grade: 'B-', color: 'text-teal-400', bg: 'bg-teal-500/20', border: 'border-teal-500' };
    if (gpa >= 2.50) return { grade: 'C+', color: 'text-yellow-400', bg: 'bg-yellow-500/20', border: 'border-yellow-500' };
    if (gpa >= 2.25) return { grade: 'C', color: 'text-amber-400', bg: 'bg-amber-500/20', border: 'border-amber-500' };
    if (gpa >= 2.00) return { grade: 'D', color: 'text-orange-400', bg: 'bg-orange-500/20', border: 'border-orange-500' };
    return { grade: 'F', color: 'text-red-400', bg: 'bg-red-500/20', border: 'border-red-500' };
  };
  
  // Calculate statistics
  const getStatistics = () => {
    if (students.length === 0) return null;
    
    const gpas = students.map(s => s.gpa);
    const average = gpas.reduce((a, b) => a + b, 0) / gpas.length;
    const highest = Math.max(...gpas);
    const lowest = Math.min(...gpas);
    
    // Grade distribution
    const gradeDistribution = {
      'A+': students.filter(s => s.gpa === 4.00).length,
      'A': students.filter(s => s.gpa >= 3.75 && s.gpa < 4.00).length,
      'A-': students.filter(s => s.gpa >= 3.50 && s.gpa < 3.75).length,
      'B+': students.filter(s => s.gpa >= 3.25 && s.gpa < 3.50).length,
      'B': students.filter(s => s.gpa >= 3.00 && s.gpa < 3.25).length,
      'B-': students.filter(s => s.gpa >= 2.75 && s.gpa < 3.00).length,
      'C+': students.filter(s => s.gpa >= 2.50 && s.gpa < 2.75).length,
      'C': students.filter(s => s.gpa >= 2.25 && s.gpa < 2.50).length,
      'D': students.filter(s => s.gpa >= 2.00 && s.gpa < 2.25).length,
      'F': students.filter(s => s.gpa < 2.00).length
    };
    
    return {
      average: average.toFixed(2),
      highest: highest.toFixed(2),
      lowest: lowest.toFixed(2),
      total: students.length,
      gradeDistribution
    };
  };
  
  // Filter and sort students
  const getFilteredStudents = () => {
    let filtered = [...students];
    
    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(s => 
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.registration.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Apply sorting
    switch (sortBy) {
      case 'gpa-desc':
        filtered.sort((a, b) => b.gpa - a.gpa);
        break;
      case 'gpa-asc':
        filtered.sort((a, b) => a.gpa - b.gpa);
        break;
      case 'name-asc':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'registration':
        filtered.sort((a, b) => a.registration.localeCompare(b.registration));
        break;
      default:
        break;
    }
    
    return filtered;
  };
  
  const stats = getStatistics();
  const filteredStudents = getFilteredStudents();
  
  // Handle escape key to close modal
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && selectedStudent) {
        setSelectedStudent(null);
      }
    };
    
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [selectedStudent]);
  
  // Get student's rank
  const getStudentRank = (student) => {
    const sortedByGPA = [...students].sort((a, b) => b.gpa - a.gpa);
    return sortedByGPA.findIndex(s => s.id === student.id) + 1;
  };
  
  // Get percentile
  const getPercentile = (student) => {
    const rank = getStudentRank(student);
    // For the last person (worst rank), percentile should be 0
    // For the first person (best rank), percentile should be close to 100
    const percentile = ((students.length - rank) / students.length) * 100;
    return percentile.toFixed(1);
  };
  
  // Calculate comparison with average
  const getComparisonWithAverage = (gpa) => {
    if (!stats) return { diff: 0, text: 'N/A' };
    const diff = gpa - parseFloat(stats.average);
    const sign = diff >= 0 ? '+' : '';
    return {
      diff: diff.toFixed(2),
      text: `${sign}${diff.toFixed(2)} from average`,
      isAbove: diff >= 0
    };
  };
  
  return (
    <div className={`min-h-screen p-6 ${darkMode ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white' : 'bg-gradient-to-br from-gray-50 via-white to-gray-100 text-gray-900'}`}>
      {/* Student Detail Modal */}
      {selectedStudent && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn"
          onClick={() => setSelectedStudent(null)}
        >
          <div 
            className={`relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl ${darkMode ? 'bg-gradient-to-br from-gray-800 to-gray-900' : 'bg-gradient-to-br from-white to-gray-50'} shadow-2xl border-2 ${getGradeInfo(selectedStudent.gpa).border}`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setSelectedStudent(null)}
              className={`absolute top-6 right-6 w-12 h-12 rounded-full ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} flex items-center justify-center text-2xl transition-all z-10`}
            >
              ✕
            </button>
            
            {/* Header Section */}
            <div className={`p-8 rounded-t-3xl ${getGradeInfo(selectedStudent.gpa).bg} border-b-4 ${getGradeInfo(selectedStudent.gpa).border}`}>
              <div className="flex items-start justify-between mb-6">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className={`text-6xl font-black ${getGradeInfo(selectedStudent.gpa).color}`}>
                      #{getStudentRank(selectedStudent)}
                    </div>
                    <div>
                      <h2 className="text-4xl font-bold mb-1">{selectedStudent.name}</h2>
                      <p className={`text-xl ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        {selectedStudent.registration}
                      </p>
                    </div>
                  </div>
                </div>
                <div className={`text-center px-6 py-4 rounded-2xl ${getGradeInfo(selectedStudent.gpa).bg} border-2 ${getGradeInfo(selectedStudent.gpa).border}`}>
                  <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-1`}>Grade</div>
                  <div className={`text-6xl font-black ${getGradeInfo(selectedStudent.gpa).color}`}>
                    {getGradeInfo(selectedStudent.gpa).grade}
                  </div>
                </div>
              </div>
              
              {/* Semester Badge */}
              <div className={`inline-block px-4 py-2 rounded-xl ${darkMode ? 'bg-gray-700' : 'bg-white/50'} border ${darkMode ? 'border-gray-600' : 'border-gray-300'}`}>
                <span className="font-semibold">
                  📚 {semesters.find(s => s.id === selectedStudent.semester)?.name || selectedStudent.semester}
                </span>
              </div>
            </div>
            
            {/* GPA Section */}
            <div className="p-8">
              <div className="grid md:grid-cols-2 gap-6 mb-8">
                {/* GPA Card */}
                <div className={`rounded-2xl p-6 ${darkMode ? 'bg-gray-800/50' : 'bg-gray-100'} border-2 ${getGradeInfo(selectedStudent.gpa).border}`}>
                  <h3 className={`text-sm font-semibold ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-2`}>
                    Grade Point Average
                  </h3>
                  <div className="flex items-end gap-2 mb-4">
                    <div className={`text-6xl font-black ${getGradeInfo(selectedStudent.gpa).color}`}>
                      {selectedStudent.gpa.toFixed(2)}
                    </div>
                    <div className={`text-2xl ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-2`}>
                      / 4.00
                    </div>
                  </div>
                  <div className={`h-4 rounded-full ${darkMode ? 'bg-gray-700' : 'bg-gray-300'} overflow-hidden`}>
                    <div
                      className={`h-4 rounded-full ${getGradeInfo(selectedStudent.gpa).color.replace('text-', 'bg-')} transition-all duration-1000`}
                      style={{ width: `${(selectedStudent.gpa / 4) * 100}%` }}
                    ></div>
                  </div>
                  <div className="text-right mt-2">
                    <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      {((selectedStudent.gpa / 4) * 100).toFixed(1)}% of maximum
                    </span>
                  </div>
                </div>
                
                {/* Performance Metrics */}
                <div className={`rounded-2xl p-6 ${darkMode ? 'bg-gray-800/50' : 'bg-gray-100'}`}>
                  <h3 className={`text-sm font-semibold ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-4`}>
                    Performance Metrics
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between mb-1">
                        <span>Class Rank</span>
                        <span className="font-bold">{getStudentRank(selectedStudent)} of {students.length}</span>
                      </div>
                      <div className={`h-2 rounded-full ${darkMode ? 'bg-gray-700' : 'bg-gray-300'}`}>
                        <div
                          className="h-2 rounded-full bg-blue-500"
                          style={{ width: `${parseFloat(getPercentile(selectedStudent))}%` }}
                        ></div>
                      </div>
                    </div>
                    
                    <div>
                      <div className="flex justify-between mb-1">
                        <span>Percentile</span>
                        <span className="font-bold">{getPercentile(selectedStudent)}%</span>
                      </div>
                      <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        {parseFloat(getPercentile(selectedStudent)) > 0 
                          ? `Better than ${getPercentile(selectedStudent)}% of class`
                          : 'Needs improvement'}
                      </div>
                    </div>
                    
                    <div>
                      <div className="flex justify-between items-center">
                        <span>vs. Class Average</span>
                        <span className={`font-bold ${getComparisonWithAverage(selectedStudent.gpa).isAbove ? 'text-green-400' : 'text-red-400'}`}>
                          {getComparisonWithAverage(selectedStudent.gpa).isAbove ? '▲' : '▼'} {Math.abs(parseFloat(getComparisonWithAverage(selectedStudent.gpa).diff)).toFixed(2)}
                        </span>
                      </div>
                      <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        {getComparisonWithAverage(selectedStudent.gpa).text}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Statistics Comparison */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className={`rounded-xl p-4 text-center ${darkMode ? 'bg-gray-800/50' : 'bg-gray-100'}`}>
                  <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-1`}>Your GPA</div>
                  <div className={`text-2xl font-bold ${getGradeInfo(selectedStudent.gpa).color}`}>
                    {selectedStudent.gpa.toFixed(2)}
                  </div>
                </div>
                <div className={`rounded-xl p-4 text-center ${darkMode ? 'bg-gray-800/50' : 'bg-gray-100'}`}>
                  <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-1`}>Class Average</div>
                  <div className="text-2xl font-bold text-yellow-400">
                    {stats.average}
                  </div>
                </div>
                <div className={`rounded-xl p-4 text-center ${darkMode ? 'bg-gray-800/50' : 'bg-gray-100'}`}>
                  <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-1`}>Highest</div>
                  <div className="text-2xl font-bold text-green-400">
                    {stats.highest}
                  </div>
                </div>
                <div className={`rounded-xl p-4 text-center ${darkMode ? 'bg-gray-800/50' : 'bg-gray-100'}`}>
                  <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-1`}>Points to Top</div>
                  <div className="text-2xl font-bold text-blue-400">
                    {(parseFloat(stats.highest) - selectedStudent.gpa).toFixed(2)}
                  </div>
                </div>
              </div>
              
              {/* Status Badge */}
              <div className="text-center">
                <div className={`inline-block px-8 py-4 rounded-2xl text-xl font-bold ${selectedStudent.gpa >= 2.00 ? 'bg-green-500/20 text-green-400 border-2 border-green-500' : 'bg-red-500/20 text-red-400 border-2 border-red-500'}`}>
                  {selectedStudent.gpa >= 2.00 ? '✓ PASSED' : '✗ FAILED'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
              EEE Department Results
            </h1>
            <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
              Academic Performance Dashboard
            </p>
          </div>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`p-3 rounded-xl ${darkMode ? 'bg-gray-800 hover:bg-gray-700' : 'bg-white hover:bg-gray-100'} transition-all shadow-lg`}
          >
            {darkMode ? '☀️' : '🌙'}
          </button>
        </div>
        
        {/* Semester Selection & File Upload */}
        <div className={`rounded-2xl p-6 mb-6 ${darkMode ? 'bg-gray-800/50 backdrop-blur-sm' : 'bg-white/80 backdrop-blur-sm'} shadow-xl border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                Select Semester
              </label>
              <select
                value={selectedSemester}
                onChange={(e) => handleSemesterChange(e.target.value)}
                className={`w-full p-3 rounded-xl ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border focus:ring-2 focus:ring-blue-500 outline-none`}
              >
                {semesters.map(sem => (
                  <option key={sem.id} value={sem.id}>{sem.name}</option>
                ))}
              </select>
            </div>
            
            {/* OPTIONAL: Hide this section for static deployment */}
            {/* Uncomment the section below ONLY during development to upload and generate data */}
            {/* 
            <div>
              <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                Upload Excel File (Development Only)
              </label>
              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileUpload}
                className={`w-full p-3 rounded-xl ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-500 file:text-white file:cursor-pointer hover:file:bg-blue-600`}
              />
            </div>
            */}
          </div>
          <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mt-4`}>
            📊 Showing results for {semesters.find(s => s.id === selectedSemester)?.name}
          </p>
        </div>
        
        {students.length > 0 && (
          <>
            {/* Statistics Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-3 mb-6">
              <div className={`rounded-xl p-4 ${darkMode ? 'bg-gradient-to-br from-blue-500/20 to-blue-600/10 border-blue-500/30' : 'bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200'} border shadow-lg`}>
                <p className={`text-sm ${darkMode ? 'text-blue-300' : 'text-blue-600'} font-medium`}>Total</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              
              <div className={`rounded-xl p-4 ${darkMode ? 'bg-gradient-to-br from-yellow-500/20 to-yellow-600/10 border-yellow-500/30' : 'bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200'} border shadow-lg`}>
                <p className={`text-sm ${darkMode ? 'text-yellow-300' : 'text-yellow-600'} font-medium`}>Average</p>
                <p className="text-2xl font-bold">{stats.average}</p>
              </div>
              
              <div className={`rounded-xl p-4 ${darkMode ? 'bg-gradient-to-br from-emerald-500/20 to-emerald-600/10 border-emerald-500/30' : 'bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200'} border shadow-lg`}>
                <p className={`text-sm ${darkMode ? 'text-emerald-300' : 'text-emerald-600'} font-medium`}>Highest</p>
                <p className="text-2xl font-bold">{stats.highest}</p>
              </div>
              
              <div className={`rounded-xl p-4 ${darkMode ? 'bg-gradient-to-br from-orange-500/20 to-orange-600/10 border-orange-500/30' : 'bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200'} border shadow-lg`}>
                <p className={`text-sm ${darkMode ? 'text-orange-300' : 'text-orange-600'} font-medium`}>Lowest</p>
                <p className="text-2xl font-bold">{stats.lowest}</p>
              </div>
              
              {/* Grade Distribution - Show top 3 most common grades */}
              {Object.entries(stats.gradeDistribution)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 3)
                .filter(([_, count]) => count > 0)
                .map(([grade, count]) => {
                  const percentage = ((count / stats.total) * 100).toFixed(1);
                  const gradeInfo = getGradeInfo(
                    grade === 'A+' ? 4.00 :
                    grade === 'A' ? 3.80 :
                    grade === 'A-' ? 3.60 :
                    grade === 'B+' ? 3.35 :
                    grade === 'B' ? 3.10 :
                    grade === 'B-' ? 2.85 :
                    grade === 'C+' ? 2.60 :
                    grade === 'C' ? 2.35 :
                    grade === 'D' ? 2.10 : 1.50
                  );
                  return (
                    <div key={grade} className={`rounded-xl p-4 ${gradeInfo.bg} border ${gradeInfo.border} shadow-lg`}>
                      <p className={`text-sm ${gradeInfo.color} font-medium`}>{grade} Grade</p>
                      <p className="text-2xl font-bold">{percentage}%</p>
                      <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{count} students</p>
                    </div>
                  );
                })}
            </div>
            
            {/* Full Grade Distribution */}
            <div className={`rounded-2xl p-6 mb-6 ${darkMode ? 'bg-gray-800/50 backdrop-blur-sm' : 'bg-white/80 backdrop-blur-sm'} shadow-xl border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
              <h2 className="text-xl font-semibold mb-4">📊 Grade Distribution</h2>
              <div className="grid grid-cols-2 md:grid-cols-5 lg:grid-cols-10 gap-3">
                {Object.entries(stats.gradeDistribution).map(([grade, count]) => {
                  const percentage = stats.total > 0 ? ((count / stats.total) * 100).toFixed(1) : 0;
                  const gradeInfo = getGradeInfo(
                    grade === 'A+' ? 4.00 :
                    grade === 'A' ? 3.80 :
                    grade === 'A-' ? 3.60 :
                    grade === 'B+' ? 3.35 :
                    grade === 'B' ? 3.10 :
                    grade === 'B-' ? 2.85 :
                    grade === 'C+' ? 2.60 :
                    grade === 'C' ? 2.35 :
                    grade === 'D' ? 2.10 : 1.50
                  );
                  return (
                    <div key={grade} className={`rounded-xl p-3 text-center ${gradeInfo.bg} border ${gradeInfo.border}`}>
                      <div className={`text-2xl font-black ${gradeInfo.color} mb-1`}>{grade}</div>
                      <div className="text-xl font-bold mb-1">{percentage}%</div>
                      <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        {count} {count === 1 ? 'student' : 'students'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            
            {/* Controls */}
            <div className={`rounded-2xl p-4 mb-6 ${darkMode ? 'bg-gray-800/50 backdrop-blur-sm' : 'bg-white/80 backdrop-blur-sm'} shadow-xl border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
              <div className="flex flex-wrap gap-4 items-center">
                <div className="flex-1 min-w-[200px]">
                  <input
                    type="text"
                    placeholder="🔍 Search by name or registration..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`w-full p-3 rounded-xl ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500'} border focus:ring-2 focus:ring-blue-500 outline-none`}
                  />
                </div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className={`p-3 rounded-xl ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border focus:ring-2 focus:ring-blue-500 outline-none`}
                >
                  <option value="gpa-desc">GPA (High to Low)</option>
                  <option value="gpa-asc">GPA (Low to High)</option>
                  <option value="name-asc">Name (A-Z)</option>
                  <option value="registration">Registration No.</option>
                </select>
                <div className="flex gap-2">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-3 rounded-xl ${viewMode === 'grid' ? 'bg-blue-500 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-700'} transition-all`}
                  >
                    ⊞ Grid
                  </button>
                  <button
                    onClick={() => setViewMode('leaderboard')}
                    className={`p-3 rounded-xl ${viewMode === 'leaderboard' ? 'bg-blue-500 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-700'} transition-all`}
                  >
                    🏆 Stats
                  </button>
                  <button
                    onClick={() => setViewMode('table')}
                    className={`p-3 rounded-xl ${viewMode === 'table' ? 'bg-blue-500 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-700'} transition-all`}
                  >
                    ≡ Table
                  </button>
                </div>
              </div>
            </div>
            
            {/* Results Display */}
            {viewMode === 'leaderboard' ? (
              /* Leaderboard/Football Stats View */
              <div className="space-y-3">
                {/* Top 3 Podium */}
                {filteredStudents.length >= 3 && (
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    {/* 2nd Place */}
                    <div className={`rounded-2xl p-6 ${darkMode ? 'bg-gradient-to-br from-gray-700 to-gray-800' : 'bg-gradient-to-br from-gray-100 to-gray-200'} border-2 border-gray-400 shadow-xl transform translate-y-4`}>
                      <div className="text-center">
                        <div className="text-5xl mb-2">🥈</div>
                        <div className="text-6xl font-black text-gray-400 mb-2">2</div>
                        <h3 
                          className="font-bold text-lg mb-1 truncate cursor-pointer hover:text-blue-400 transition-colors" 
                          onClick={() => setSelectedStudent(filteredStudents[1])}
                          title={filteredStudents[1].name}
                        >
                          {filteredStudents[1].name}
                        </h3>
                        <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-2`}>
                          {filteredStudents[1].registration}
                        </p>
                        <div className="text-3xl font-black text-gray-400">
                          {filteredStudents[1].gpa.toFixed(2)}
                        </div>
                        <div className={`mt-2 px-3 py-1 rounded-lg ${getGradeInfo(filteredStudents[1].gpa).bg} inline-block`}>
                          <span className={`font-bold ${getGradeInfo(filteredStudents[1].gpa).color}`}>
                            {getGradeInfo(filteredStudents[1].gpa).grade}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    {/* 1st Place */}
                    <div className={`rounded-2xl p-6 ${darkMode ? 'bg-gradient-to-br from-yellow-600 to-yellow-700' : 'bg-gradient-to-br from-yellow-300 to-yellow-400'} border-2 border-yellow-500 shadow-2xl transform -translate-y-2 scale-105`}>
                      <div className="text-center">
                        <div className="text-6xl mb-2 animate-pulse">👑</div>
                        <div className="text-7xl font-black text-yellow-900 mb-2">1</div>
                        <h3 
                          className="font-bold text-xl mb-1 text-yellow-900 truncate cursor-pointer hover:text-yellow-700 transition-colors" 
                          onClick={() => setSelectedStudent(filteredStudents[0])}
                          title={filteredStudents[0].name}
                        >
                          {filteredStudents[0].name}
                        </h3>
                        <p className="text-sm text-yellow-800 mb-2">
                          {filteredStudents[0].registration}
                        </p>
                        <div className="text-4xl font-black text-yellow-900">
                          {filteredStudents[0].gpa.toFixed(2)}
                        </div>
                        <div className="mt-2 px-4 py-1 rounded-lg bg-yellow-900/30 inline-block">
                          <span className="font-bold text-yellow-900 text-lg">
                            {getGradeInfo(filteredStudents[0].gpa).grade}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    {/* 3rd Place */}
                    <div className={`rounded-2xl p-6 ${darkMode ? 'bg-gradient-to-br from-orange-700 to-orange-800' : 'bg-gradient-to-br from-orange-200 to-orange-300'} border-2 border-orange-500 shadow-xl transform translate-y-4`}>
                      <div className="text-center">
                        <div className="text-5xl mb-2">🥉</div>
                        <div className="text-6xl font-black text-orange-600 mb-2">3</div>
                        <h3 
                          className="font-bold text-lg mb-1 truncate cursor-pointer hover:text-blue-400 transition-colors" 
                          onClick={() => setSelectedStudent(filteredStudents[2])}
                          title={filteredStudents[2].name}
                        >
                          {filteredStudents[2].name}
                        </h3>
                        <p className={`text-sm ${darkMode ? 'text-orange-300' : 'text-orange-700'} mb-2`}>
                          {filteredStudents[2].registration}
                        </p>
                        <div className="text-3xl font-black text-orange-600">
                          {filteredStudents[2].gpa.toFixed(2)}
                        </div>
                        <div className={`mt-2 px-3 py-1 rounded-lg ${getGradeInfo(filteredStudents[2].gpa).bg} inline-block`}>
                          <span className={`font-bold ${getGradeInfo(filteredStudents[2].gpa).color}`}>
                            {getGradeInfo(filteredStudents[2].gpa).grade}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Rest of Rankings - Football Stats Style */}
                <div className={`rounded-2xl overflow-hidden ${darkMode ? 'bg-gray-800/50 backdrop-blur-sm' : 'bg-white/80 backdrop-blur-sm'} shadow-xl border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                  <div className={`p-4 ${darkMode ? 'bg-gray-900/50' : 'bg-gray-100'} border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                    <h3 className="font-bold text-lg">📊 Complete Rankings</h3>
                  </div>
                  <div className="divide-y divide-gray-700">
                    {filteredStudents.slice(filteredStudents.length >= 3 ? 3 : 0).map((student, index) => {
                      const actualRank = (filteredStudents.length >= 3 ? 3 : 0) + index + 1;
                      const gradeInfo = getGradeInfo(student.gpa);
                      const isTopTen = actualRank <= 10;
                      
                      return (
                        <div
                          key={student.id}
                          className={`p-4 ${darkMode ? 'hover:bg-gray-700/50' : 'hover:bg-gray-50'} transition-colors ${isTopTen ? 'bg-blue-500/5' : ''}`}
                        >
                          <div className="flex items-center gap-4">
                            {/* Rank */}
                            <div className="w-16 text-center">
                              <div className={`text-2xl font-black ${isTopTen ? 'text-blue-400' : darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                {actualRank}
                              </div>
                            </div>
                            
                            {/* Student Info */}
                            <div className="flex-1 min-w-0">
                              <h4 
                                className="font-bold text-lg truncate cursor-pointer hover:text-blue-400 transition-colors" 
                                onClick={() => setSelectedStudent(student)}
                                title={student.name}
                              >
                                {student.name}
                              </h4>
                              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                {student.registration}
                              </p>
                            </div>
                            
                            {/* Stats */}
                            <div className="flex items-center gap-6">
                              {/* Grade Badge */}
                              <div className={`px-4 py-2 rounded-xl ${gradeInfo.bg} border ${gradeInfo.border}`}>
                                <span className={`text-xl font-black ${gradeInfo.color}`}>
                                  {gradeInfo.grade}
                                </span>
                              </div>
                              
                              {/* GPA Display */}
                              <div className="text-right min-w-[100px]">
                                <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-1`}>
                                  GPA
                                </div>
                                <div className={`text-3xl font-black ${gradeInfo.color}`}>
                                  {student.gpa.toFixed(2)}
                                </div>
                              </div>
                              
                              {/* Performance Bar */}
                              <div className="w-24">
                                <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-1 text-center`}>
                                  {((student.gpa / 4) * 100).toFixed(0)}%
                                </div>
                                <div className={`h-3 rounded-full ${darkMode ? 'bg-gray-700' : 'bg-gray-200'}`}>
                                  <div
                                    className={`h-3 rounded-full ${gradeInfo.color.replace('text-', 'bg-')} transition-all duration-500`}
                                    style={{ width: `${(student.gpa / 4) * 100}%` }}
                                  ></div>
                                </div>
                              </div>
                              
                              {/* Status Badge */}
                              <div className="w-20">
                                <span className={`px-3 py-1 rounded-lg text-sm font-bold ${student.gpa >= 2.00 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                                  {student.gpa >= 2.00 ? 'PASS' : 'FAIL'}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                {filteredStudents.map((student, index) => {
                  const gradeInfo = getGradeInfo(student.gpa);
                  return (
                    <div
                      key={student.id}
                      className={`rounded-2xl p-5 ${darkMode ? 'bg-gray-800/70 backdrop-blur-sm hover:bg-gray-800' : 'bg-white hover:bg-gray-50'} border-2 ${gradeInfo.border} shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1`}
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div className={`text-xs font-bold px-2 py-1 rounded-lg ${gradeInfo.bg} ${gradeInfo.color}`}>
                          #{index + 1}
                        </div>
                        <div className={`text-2xl font-black ${gradeInfo.color}`}>
                          {gradeInfo.grade}
                        </div>
                      </div>
                      <h3 className="font-bold text-lg mb-1 truncate cursor-pointer hover:text-blue-400 transition-colors" title={student.name} onClick={() => setSelectedStudent(student)}>
                        {student.name}
                      </h3>
                      <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-3`}>
                        {student.registration}
                      </p>
                      <div className={`rounded-xl p-3 ${gradeInfo.bg} border ${gradeInfo.border}`}>
                        <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-1`}>
                          GPA
                        </p>
                        <p className={`text-3xl font-black ${gradeInfo.color}`}>
                          {student.gpa.toFixed(2)}
                        </p>
                        <div className={`mt-2 h-1.5 rounded-full ${darkMode ? 'bg-gray-700' : 'bg-gray-200'}`}>
                          <div
                            className={`h-1.5 rounded-full ${gradeInfo.color.replace('text-', 'bg-')}`}
                            style={{ width: `${(student.gpa / 4) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className={`rounded-2xl overflow-hidden ${darkMode ? 'bg-gray-800/50 backdrop-blur-sm' : 'bg-white/80 backdrop-blur-sm'} shadow-xl border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className={darkMode ? 'bg-gray-900/50' : 'bg-gray-100'}>
                      <tr>
                        <th className="p-4 text-left font-semibold">Rank</th>
                        <th className="p-4 text-left font-semibold">Registration</th>
                        <th className="p-4 text-left font-semibold">Name</th>
                        <th className="p-4 text-center font-semibold">GPA</th>
                        <th className="p-4 text-center font-semibold">Grade</th>
                        <th className="p-4 text-center font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredStudents.map((student, index) => {
                        const gradeInfo = getGradeInfo(student.gpa);
                        return (
                          <tr
                            key={student.id}
                            className={`${darkMode ? 'border-gray-700 hover:bg-gray-700/50' : 'border-gray-200 hover:bg-gray-50'} border-t transition-colors`}
                          >
                            <td className="p-4">
                              <span className={`font-bold px-3 py-1 rounded-lg ${gradeInfo.bg} ${gradeInfo.color}`}>
                                #{index + 1}
                              </span>
                            </td>
                            <td className="p-4 font-mono">{student.registration}</td>
                            <td 
                              className="p-4 font-medium cursor-pointer hover:text-blue-400 transition-colors" 
                              onClick={() => setSelectedStudent(student)}
                            >
                              {student.name}
                            </td>
                            <td className="p-4 text-center">
                              <span className={`text-xl font-bold ${gradeInfo.color}`}>
                                {student.gpa.toFixed(2)}
                              </span>
                            </td>
                            <td className="p-4 text-center">
                              <span className={`text-lg font-black ${gradeInfo.color}`}>
                                {gradeInfo.grade}
                              </span>
                            </td>
                            <td className="p-4 text-center">
                              <span className={`px-3 py-1 rounded-lg font-medium ${student.gpa >= 2.00 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                                {student.gpa >= 2.00 ? 'Pass' : 'Fail'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            
            {filteredStudents.length === 0 && (
              <div className={`text-center py-12 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                <p className="text-xl">No results found matching your search.</p>
              </div>
            )}
          </>
        )}
        
        {students.length === 0 && (
          <div className={`text-center py-20 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            <div className="text-6xl mb-4">📊</div>
            <p className="text-xl mb-2">No data uploaded yet</p>
            <p>Select a semester and upload an Excel file to view results</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default UniversityResultViewer;