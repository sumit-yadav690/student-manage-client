import React, { useEffect, useState } from 'react';
import { ArrowLeftIcon } from '@heroicons/react/24/solid';


const UtrSubmission = () => {
  const [students, setStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [zoomImage, setZoomImage] = useState(null);
  const [popupData, setPopupData] = useState({ studentId: null, file: null, previewUrl: '', utrNumber: '', utrAmount: '' });

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const regRes = await fetch("http://localhost:8000/api/registration/all");
      const regData = await regRes.json();
      const utrRes = await fetch("http://localhost:8000/api/utr/all");
      const utrData = await utrRes.json();

      const merged = regData.map(reg => {
        const match = utrData.find(utr =>
          utr.firstName === reg.firstName &&
          utr.lastName === reg.lastName &&
          utr.fatherName === reg.fatherName &&
          utr.course === reg.course &&
          utr.institute === reg.institute
        );

        return {
          ...reg,
          utrId: match?._id || null,
          utrNumber: match?.utrNumber || '',
          utrAmount: match?.utrAmount || '',
          utrSheet: match?.utrSheet || ''
        };
      });

      setStudents(merged);
    } catch (err) {
      console.error("Error fetching UTR data:", err);
    }
  };

  const handleSearch = (e) => setSearchTerm(e.target.value.toLowerCase());

  const openPopup = (studentId) => {
    setPopupData({ studentId, file: null, previewUrl: '', utrNumber: '', utrAmount: '' });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    const previewUrl = file ? URL.createObjectURL(file) : '';
    setPopupData(prev => ({ ...prev, file, previewUrl }));
  };

  const handleUpload = async () => {
    if (!popupData.file || !popupData.studentId || !popupData.utrNumber || !popupData.utrAmount) {
      return alert("All fields are required");
    }

    const student = students.find(s => s._id === popupData.studentId);
    const formData = new FormData();
    formData.append("studentId", student._id);
    formData.append("firstName", student.firstName);
    formData.append("lastName", student.lastName);
    formData.append("fatherName", student.fatherName);
    formData.append("course", student.course);
    formData.append("institute", student.institute);
    formData.append("utrNumber", popupData.utrNumber);
    formData.append("utrAmount", popupData.utrAmount);
    formData.append("utrSheet", popupData.file);

    try {
      const res = await fetch("http://localhost:8000/api/utr/submit", {
        method: "POST",
        body: formData
      });
      const result = await res.json();
      if (result.status === 1) {
        fetchStudents();
        setPopupData({ studentId: null, file: null, previewUrl: '', utrNumber: '', utrAmount: '' });
      } else {
        alert("❌ Upload failed");
      }
    } catch (err) {
      console.error("Upload error:", err);
    }
  };

  const handleDelete = async (utrId) => {
    if (!utrId) return alert("No UTR to delete");
    if (window.confirm("Delete this UTR?")) {
      try {
        const res = await fetch(`http://localhost:8000/api/utr/delete/${utrId}`, { method: 'DELETE' });
        if (res.ok) {
          alert("UTR deleted");
          fetchStudents();
        } else {
          alert("Delete failed");
        }
      } catch (err) {
        console.error("Delete error:", err);
      }
    }
  };

  const filtered = students.filter(student =>
    `${student.firstName} ${student.lastName}`.toLowerCase().includes(searchTerm) ||
    student.fatherName?.toLowerCase().includes(searchTerm) ||
    student.course?.toLowerCase().includes(searchTerm) ||
    student.institute?.toLowerCase().includes(searchTerm)
  );

  return (
    <>
      <div className="text-center py-6 text-white text-3xl font-bold header shadow-md relative">
        <button onClick={() => window.history.back()} className="absolute left-6 top-1/2 transform -translate-y-1/2 bg-white text-black px-3 py-1 border border-gray-300 rounded flex items-center gap-1" >
          <ArrowLeftIcon className="h-5 w-5" />
        </button> UTR Submission
      </div>
      <div className="p-4 max-w-screen-xl mx-auto">
        <input type="text"  placeholder="Search students..."  className="w-full p-3 border border-gray-300 rounded shadow-sm mb-6"  value={searchTerm}  onChange={handleSearch} />

        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-left border rounded shadow-md">
            <thead className="bg-indigo-100 text-indigo-800">
              <tr>
                <th className="p-3 border">Student Name</th>
                <th className="p-3 border">Father Name</th>
                <th className="p-3 border">Course</th>
                <th className="p-3 border">Institute</th>
                <th className="p-3 border">UTR No</th>
                <th className="p-3 border">UTR Amount</th>
                <th className="p-3 border">UTR Sheet</th>
                <th className="p-3 border">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(student => (
                <tr key={student._id} className="bg-white border hover:bg-gray-50">
                  <td className="p-3 border whitespace-nowrap">{student.firstName} {student.lastName}</td>
                  <td className="p-3 border whitespace-nowrap">{student.fatherName}</td>
                  <td className="p-3 border whitespace-nowrap">{student.course}</td>
                  <td className="p-3 border whitespace-nowrap">{student.institute}</td>
                  <td className="p-3 border whitespace-nowrap">{student.utrNumber || '-'}</td>
                  <td className="p-3 border whitespace-nowrap">{student.utrAmount ? `₹${student.utrAmount}` : '-'}</td>
                  <td className="p-3 border">
                    {student.utrSheet ? (
                      <img  src={`http://localhost:8000/${student.utrSheet}`}  alt="UTR"  className="h-12 w-12 rounded object-cover cursor-pointer hover:scale-105 transition" onClick={() => setZoomImage(`http://localhost:8000/${student.utrSheet}`)}/>
                    ) : '-'}
                  </td>
                  <td className="p-3 border">
                    <div className="flex flex-col sm:flex-row sm:space-x-2 space-y-2 sm:space-y-0">
                      <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1 text-xs rounded"  onClick={() => openPopup(student._id)}  >Upload</button>
                      <button className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 text-xs rounded" onClick={() => handleDelete(student.utrId)} disabled={!student.utrId}  >Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {popupData.studentId && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center px-4">
            <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
              <h2 className="text-xl font-semibold mb-4 text-center">Upload UTR</h2>
              <input type="text"  placeholder="UTR Number"  value={popupData.utrNumber}  onChange={(e) => setPopupData(prev => ({ ...prev, utrNumber: e.target.value }))}  className="w-full mb-2 p-2 border rounded"  required  />
              <input  type="number"  placeholder="UTR Amount" value={popupData.utrAmount}  onChange={(e) => setPopupData(prev => ({ ...prev, utrAmount: e.target.value }))}  className="w-full mb-2 p-2 border rounded"  required  />
              <input type="file" onChange={handleFileChange} className="w-full mb-2" />
              {popupData.previewUrl && <img src={popupData.previewUrl} className="h-24 w-full object-cover mb-2 rounded" alt="Preview" />}

              <div className="flex justify-end space-x-2">
                <button onClick={handleUpload} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded">Upload</button>
                <button onClick={() => setPopupData({ studentId: null, file: null, previewUrl: '', utrNumber: '', utrAmount: '' })} className="bg-gray-500 text-white px-4 py-2 rounded">Cancel</button>
              </div>
            </div>
          </div>
        )}

        {zoomImage && (
          <div className="fixed inset-0 bg-black bg-opacity-80 z-50 flex justify-center items-center">
            <div className="relative">
              <img src={zoomImage} alt="Zoomed UTR" className="max-w-[90vw] max-h-[90vh] rounded shadow-lg" />
              <button onClick={() => setZoomImage(null)} className="absolute top-2 right-2 bg-red-600 text-white rounded-full px-3 py-1 text-sm shadow" title="Close" >✕</button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default UtrSubmission;
