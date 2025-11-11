import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ArrowLeftIcon } from '@heroicons/react/24/solid';


const Courses = () => {
  const [courseName, setCourseName] = useState('');
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchCourses = () => {
    axios.get('http://localhost:8000/api/course/list')
      .then(res => {
        if (res.data.status === 0) {
          setCourses(res.data.courses);
        }
      })
      .catch(() => {
        setCourses([]);
      });
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!courseName.trim()) return;

    setLoading(true);
    axios.post('http://localhost:8000/api/course/insert', { courseName })
      .then(res => {
        if (res.data.status === 0) {
          setCourseName('');
          fetchCourses();
        }
      })
      .catch(() => {
        setError('Error while saving course.');
      })
      .finally(() => setLoading(false));
  };

  const handleDelete = (id) => {
    if (!window.confirm("Are you sure you want to delete this course?")) return;

    axios.delete(`http://localhost:8000/api/course/delete/${id}`)
      .then(res => {
        if (res.data.status === 0) {
          fetchCourses();
        }
      })
      .catch(err => {
        console.error("Error deleting course:", err);
      });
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
        Course
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-4 max-w-6xl mx-auto">
        <div className="bg-white p-6 rounded shadow">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="course_name" className="block mb-2 text-sm font-medium text-gray-900">Add Course</label>
              <input
                type="text"
                id="course_name"
                className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg block w-full p-2.5"
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                disabled={loading}
                placeholder="Enter course name"
                autoComplete="off"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-5 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300"
            >
              {loading ? 'Submitting...' : 'Submit'}
            </button>
            {error && <p className="mt-2 text-red-600">{error}</p>}
          </form>
        </div>

        <div className="bg-white p-6 rounded shadow">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Courses Name</h2>
          <ul className="space-y-2 max-h-[60vh] overflow-y-auto">
            {courses.length === 0 ? (
              <li>No courses added yet.</li>
            ) : (
              courses.map((course) => (
                <li key={course._id} className="flex justify-between items-center bg-blue-100 p-3 rounded">
                  <span className="truncate max-w-[70%]">{course.courseName}</span>
                  <button
                    onClick={() => handleDelete(course._id)}
                    className="text-white bg-blue-600 px-3 py-1 rounded hover:bg-blue-700"
                  >
                    Delete
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </>
  );
};

export default Courses;
