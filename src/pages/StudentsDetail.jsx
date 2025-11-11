import React, { useEffect, useState } from 'react';
import { ArrowLeftIcon } from '@heroicons/react/24/solid';


const StudentsDetail = () => {
  const [students, setStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [zoomImage, setZoomImage] = useState(null);
  const [editData, setEditData] = useState(null);
  const [editFiles, setEditFiles] = useState({});

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = () => {
    fetch('http://localhost:8000/api/registration/all')
      .then(res => res.json())
      .then(data => setStudents(data))
      .catch(err => console.error('Error fetching students:', err));
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString();
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this student? This will also delete their certificates.")) {
      try {
        const res = await fetch(`http://localhost:8000/api/registration/delete/${id}`, {
          method: 'DELETE',
        });
        if (res.ok) {
          setStudents(students.filter(s => s._id !== id));
          alert("Deleted successfully");
        } else {
          alert("Failed to delete student");
        }
      } catch (err) {
        console.error("Error deleting student:", err);
        alert("Error deleting student");
      }
    }
  };

  const handleEdit = (student) => {
    setEditData({ ...student });
    setEditFiles({});
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      Object.keys(editData).forEach(key => formData.append(key, editData[key]));

      Object.entries(editFiles).forEach(([key, file]) => {
        if (file) formData.append(key, file);
      });

      await fetch(`http://localhost:8000/api/registration/update/${editData._id}`, {
        method: 'PUT',
        body: formData
      });

      alert('Updated successfully');
      setEditData(null);
      fetchStudents();
    } catch (err) {
      console.error("Error updating student:", err);
    }
  };

  const filteredStudents = students.filter((student) => {
    const term = searchTerm.toLowerCase();
    return (
      `${student.firstName} ${student.lastName}`.toLowerCase().includes(term) ||
      student.fatherName?.toLowerCase().includes(term) ||
      student.email?.toLowerCase().includes(term) ||
      student.course?.toLowerCase().includes(term) ||
      student.institute?.toLowerCase().includes(term) ||
      formatDate(student.admissionDate).includes(term)
    );
  });

  return (
    <>

      <div className="text-center py-6 text-white text-3xl font-bold header shadow-md relative">
        <button
          onClick={() => window.history.back()}
          className="absolute left-6 top-1/2 transform -translate-y-1/2 bg-white text-black px-3 py-1 border border-gray-300 rounded flex items-center gap-1"
        >
          <ArrowLeftIcon className="h-5 w-5" />
        </button>
        Student Details
      </div>

      <div className={`${editData ? "blur-sm pointer-events-none select-none" : ""} min-h-screen`}>
        <div className="grid grid-cols-12 px-4 md:px-10">
          <div className='col-span-12 lg:col-span-6'>
            <form className="max-w-md mx-auto mt-4" onSubmit={(e) => e.preventDefault()}>
              <label><h2 className='text-2xl my-3 text-white'>Students Detail</h2></label>
              <div className="relative">
                <input
                  type="search"
                  placeholder="Search Students Detail"
                  className="block w-full p-4 ps-10 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)} />
              </div>
            </form>
          </div>

          <div className="col-span-12">
            <div className="relative overflow-x-auto shadow-md sm:rounded-lg mt-4">
              <table className="w-full text-sm text-left text-gray-700">
                <thead className="text-xs text-gray-700 uppercase bg-gray-100">
                  <tr>
                    <th className="px-4 py-3">Student Name</th>
                    <th className="px-4 py-3">Father Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Course</th>
                    <th className="px-4 py-3">Institute</th>
                    <th className="px-4 py-3">Admission Date</th>
                    <th className="px-4 py-3">Reference Name</th>
                    <th className="px-4 py-3">Reference No</th>
                    <th className="px-4 py-3">Marksheet</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.length > 0 ? (
                    filteredStudents.map((student, index) => (
                      <tr key={index} className="bg-blue-100 border-b">
                        <td className="px-4 py-3">{student.firstName} {student.lastName}</td>
                        <td className="px-4 py-3">{student.fatherName}</td>
                        <td className="px-4 py-3">{student.email}</td>
                        <td className="px-4 py-3">{student.course}</td>
                        <td className="px-4 py-3">{student.institute}</td>
                        <td className="px-4 py-3">{formatDate(student.admissionDate)}</td>
                        <td className="px-4 py-3">{student.referenceName || '-'}</td>
                        <td className="px-4 py-3">{student.referenceNo || '-'}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2 flex-wrap">
                            {[student.tenMarksheet, student.interMarksheet, student.graduationMarksheet, student.sign].filter(Boolean).map((img, i) => (
                              <img
                                key={i}
                                src={`http://localhost:8000/${img}`}
                                className="h-12 w-12 object-cover rounded cursor-pointer border"
                                onClick={() => setZoomImage(`http://localhost:8000/${img}`)}
                              />
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <button onClick={() => handleEdit(student)} className="text-blue-600 hover:underline mr-2">Edit</button>
                          <button onClick={() => handleDelete(student._id)} className="text-red-600 hover:underline">Delete</button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td className="px-6 py-4 text-white" colSpan="10">No matching students found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {zoomImage && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50">
          <div className="relative">
            <img src={zoomImage} className="max-w-[90vw] max-h-[90vh] rounded shadow-lg" />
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

export default StudentsDetail;
