import React, { useEffect, useState } from 'react';
import { ArrowLeftIcon } from '@heroicons/react/24/solid';


const Students = () => {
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

      <div className={`${editData ? "blur-sm pointer-events-none select-none" : ""}`}>
        <div className="grid grid-cols-12 px-4 md:px-10">
          <div className='col-span-12 lg:col-span-6'>
            <form className="max-w-md mx-auto mt-4" onSubmit={(e) => e.preventDefault()}>
              <label><h2 className='text-2xl my-3'>Students Detail</h2></label>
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
              <table className="w-full text-sm text-left text-gray-500">
                <thead className="text-xs text-gray-700 uppercase bg-gray-100">
                  <tr>
                    <th className="px-4 py-3">Student Name</th>
                    <th className="px-4 py-3">Father Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Course</th>
                    <th className="px-4 py-3">Institute</th>
                    <th className="px-4 py-3">Admission Date</th>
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
                      <td className="px-6 py-4" colSpan="9">No matching students found.</td>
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

      {editData && (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center">
          <form onSubmit={handleUpdate} className="bg-white p-6 rounded shadow max-w-3xl w-full grid grid-cols-2 gap-4">
            <h2 className="text-xl mb-4 col-span-2">Edit Student</h2>
            <input className="p-2 w-full border" value={editData.firstName} onChange={(e) => setEditData({ ...editData, firstName: e.target.value })} placeholder="First Name" />
            <input className="p-2 w-full border" value={editData.lastName} onChange={(e) => setEditData({ ...editData, lastName: e.target.value })} placeholder="Last Name" />
            <input className="p-2 w-full border" value={editData.fatherName} onChange={(e) => setEditData({ ...editData, fatherName: e.target.value })} placeholder="Father Name" />
            <input className="p-2 w-full border" value={editData.email} onChange={(e) => setEditData({ ...editData, email: e.target.value })} placeholder="Email" />
            <input className="p-2 w-full border" value={editData.course} onChange={(e) => setEditData({ ...editData, course: e.target.value })} placeholder="Course" />
            <input className="p-2 w-full border" value={editData.institute} onChange={(e) => setEditData({ ...editData, institute: e.target.value })} placeholder="Institute" />
            <input type="date" className="p-2 w-full border" value={editData.admissionDate?.split('T')[0]} onChange={(e) => setEditData({ ...editData, admissionDate: e.target.value })} />

            <label className="block col-span-2">Update 10th Marksheet</label>
            <input type="file" onChange={(e) => setEditFiles({ ...editFiles, tenMarksheet: e.target.files[0] })} className="col-span-2" />

            <label className="block col-span-2">Update 12th Marksheet</label>
            <input type="file" onChange={(e) => setEditFiles({ ...editFiles, interMarksheet: e.target.files[0] })} className="col-span-2" />

            <label className="block col-span-2">Update Graduation Marksheet</label>
            <input type="file" onChange={(e) => setEditFiles({ ...editFiles, graduationMarksheet: e.target.files[0] })} className="col-span-2" />

            <label className="block col-span-2">Update Sign</label>
            <input type="file" onChange={(e) => setEditFiles({ ...editFiles, sign: e.target.files[0] })} className="col-span-2" />

            <div className="col-span-2 flex justify-end gap-4 mt-4">
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">Save Changes</button>
              <button type="button" onClick={() => setEditData(null)} className="text-gray-500">Cancel</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
};

export default Students;