import React, { useEffect, useState } from 'react';
import { ArrowLeftIcon } from '@heroicons/react/24/solid';


const CertificateSubmission = () => {
  const [students, setStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [zoomImage, setZoomImage] = useState(null);
  const [popupData, setPopupData] = useState({ studentId: null, field: '', file: null, previewUrl: '' });

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const regRes = await fetch("http://localhost:8000/api/registration/all");
      const regData = await regRes.json();
      const certRes = await fetch("http://localhost:8000/api/certificates/all");
      const certData = await certRes.json();

      const merged = regData.map(reg => {
        const match = certData.find(cert =>
          cert.firstName === reg.firstName &&
          cert.lastName === reg.lastName &&
          cert.fatherName === reg.fatherName &&
          cert.course === reg.course &&
          cert.institute === reg.institute
        );

        return {
          ...reg,
          certId: match?._id || null,
          migrationCertificate: match?.migrationCertificate || '',
          provisionalCertificate: match?.provisionalCertificate || '',
          transferCertificate: match?.transferCertificate || ''
        };
      });

      setStudents(merged);
    } catch (err) {
      console.error("Error merging student data:", err);
    }
  };

  const handleSearch = (e) => setSearchTerm(e.target.value.toLowerCase());

  const handleDelete = async (certId) => {
    if (!certId) return alert("Certificate not found to delete.");
    if (window.confirm("Are you sure you want to delete this certificate?")) {
      try {
        const res = await fetch(`http://localhost:8000/api/certificates/delete/${certId}`, { method: 'DELETE' });
        if (res.ok) {
          alert("Deleted successfully");
          setStudents(prev => prev.map(student => student.certId === certId ? {
            ...student,
            certId: null,
            migrationCertificate: '',
            provisionalCertificate: '',
            transferCertificate: ''
          } : student));
        } else {
          alert("Failed to delete certificate");
        }
      } catch (err) {
        console.error("Error deleting certificate:", err);
        alert("Error deleting certificate");
      }
    }
  };

  const filtered = students.filter(student =>
    `${student.firstName} ${student.lastName}`.toLowerCase().includes(searchTerm) ||
    student.fatherName?.toLowerCase().includes(searchTerm) ||
    student.course?.toLowerCase().includes(searchTerm) ||
    student.institute?.toLowerCase().includes(searchTerm)
  );

  const openPopup = (studentId, field) => setPopupData({ studentId, field, file: null, previewUrl: '' });

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    const previewUrl = URL.createObjectURL(file);
    setPopupData(prev => ({ ...prev, file, previewUrl }));
  };

  const handleUpload = async () => {
    if (!popupData.file || !popupData.studentId) return;

    const formData = new FormData();
    formData.append("studentId", popupData.studentId);
    formData.append(popupData.field, popupData.file);

    try {
      const res = await fetch("http://localhost:8000/api/certificates/submit", {
        method: "POST",
        body: formData
      });
      const result = await res.json();

      if (result.status === 1) {
        
        setStudents(prev => prev.map(student => {
          if (student._id === popupData.studentId) {
            return {
              ...student,
              certId: result.data._id,
              migrationCertificate: result.data.migrationCertificate || student.migrationCertificate,
              provisionalCertificate: result.data.provisionalCertificate || student.provisionalCertificate,
              transferCertificate: result.data.transferCertificate || student.transferCertificate
            };
          }
          return student;
        }));
        setPopupData({ studentId: null, field: '', file: null, previewUrl: '' });
      } else {
        alert("❌ Upload failed");
      }
    } catch (err) {
      console.error("Upload error:", err);
    }
  };

  return (
    <>
      <div className="text-center py-6 text-white text-3xl font-bold header shadow-md relative">
        <button
          onClick={() => window.history.back()}
          className="absolute left-6 top-1/2 transform -translate-y-1/2 bg-white text-black px-3 py-1 border border-gray-300 rounded flex items-center gap-1"
        >
          <ArrowLeftIcon className="h-5 w-5" />
        </button>
        Certificate Submission
      </div>

      <div className="grid grid-cols-12 px-4 md:px-10">
        <div className='col-span-12 lg:col-span-6'>
          <form className="max-w-md mx-auto mt-4">
            <label><h2 className='text-2xl my-3'>Student Certificates</h2></label>
            <div className="relative">
              <input
                type="search"
                placeholder="Search Certificates"
                className="block w-full p-4 ps-10 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50"
                value={searchTerm}
                onChange={handleSearch} />
            </div>
          </form>
        </div>

        <div className="col-span-12">
          <div className="relative overflow-x-auto shadow-md sm:rounded-lg mt-4">
            <table className="w-full text-sm text-left text-gray-500">
              <thead className="text-xs text-gray-700 uppercase bg-gray-100">
                <tr>
                  <th className="px-4 py-3">Student Name</th>
                  <th className="px-4 py-3">Father Name</th>
                  <th className="px-4 py-3">Course</th>
                  <th className="px-4 py-3">Institute</th>
                  <th className="px-4 py-3">Certificates</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((student, index) => (
                  <tr key={index} className="bg-blue-100 border-b">
                    <td className="px-4 py-3">{student.firstName} {student.lastName}</td>
                    <td className="px-4 py-3">{student.fatherName}</td>
                    <td className="px-4 py-3">{student.course}</td>
                    <td className="px-4 py-3">{student.institute}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2 flex-wrap">
                        {[student.migrationCertificate, student.provisionalCertificate, student.transferCertificate].filter(Boolean).map((img, i) => (
                          <img
                            key={i}
                            src={`http://localhost:8000/${img}`}
                            className="h-12 w-12 object-cover rounded cursor-pointer border"
                            onClick={() => setZoomImage(`http://localhost:8000/${img}`)}
                          />
                        ))}
                      </div>
                      <div className="mt-2">
                        {['migrationCertificate', 'provisionalCertificate', 'transferCertificate'].map(field => (
                          <button
                            key={field}
                            className="bg-blue-500 hover:bg-blue-700 text-white px-3 py-1 text-xs rounded mr-2 mb-1"
                            onClick={() => openPopup(student._id, field)}
                          >
                            Upload {field.replace('Certificate', '')}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleDelete(student.certId)}
                        className="text-red-600 hover:underline"
                        disabled={!student.certId}
                      >
                        Delete Certificate
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {popupData.studentId && (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4 text-center">Upload {popupData.field.replace('Certificate', '')}</h2>
            {popupData.previewUrl && (
              <img src={popupData.previewUrl} alt="Preview" className="h-24 w-24 object-cover rounded border mb-4 mx-auto" />
            )}
            <input type="file" onChange={handleFileChange} className="w-full mb-4" />
            <div className="flex justify-end gap-2">
              <button onClick={handleUpload} className="bg-green-600 text-white px-4 py-2 rounded">Upload</button>
              <button onClick={() => setPopupData({ studentId: null, field: '', file: null, previewUrl: '' })} className="bg-gray-400 text-white px-4 py-2 rounded">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {zoomImage && (
        <div className="fixed inset-0 bg-black bg-opacity-80 z-50 flex justify-center items-center">
          <div className="relative">
            <img src={zoomImage} alt="Zoomed Certificate" className="max-w-[90vw] max-h-[90vh] rounded shadow-lg" />
            <button
              onClick={() => setZoomImage(null)}
              className="absolute top-2 right-2 text-white bg-red-600 rounded-full px-3 py-1 text-sm"
            >✕</button>
          </div>
        </div>
      )}
    </>
  );
};
 
export default CertificateSubmission;