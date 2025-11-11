import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ArrowLeftIcon } from '@heroicons/react/24/solid';


const Colleges = () => {
  const [collegeName, setCollegeName] = useState('');
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchColleges = () => {
    axios.get('http://localhost:8000/api/college/list')
      .then(res => {
        if (res.data.status === 0) {
          setColleges(res.data.colleges);
        }
      })
      .catch(() => { });
  };

  useEffect(() => {
    fetchColleges();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!collegeName.trim()) return;

    setLoading(true);

    axios.post('http://localhost:8000/api/college/insert', { collegeName })
      .then(res => {
        if (res.data.status === 0) {
          setCollegeName('');
          fetchColleges();
        }
      })
      .finally(() => setLoading(false));
  };

  const handleDelete = (id) => {
    if (!window.confirm("Are you sure you want to delete this college?")) return;

    axios.delete(`http://localhost:8000/api/college/delete/${id}`)
      .then(res => {
        if (res.data.status === 0) {
          fetchColleges();
        }
      })
      .catch(err => {
        console.error("Error deleting college:", err);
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
        College
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-4 max-w-6xl mx-auto">
        <div className="bg-white p-6 rounded shadow">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="college_name" className="block mb-2 text-sm font-medium text-gray-900">Add College</label>
              <input
                type="text"
                id="college_name"
                className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg block w-full p-2.5"
                value={collegeName}
                onChange={(e) => setCollegeName(e.target.value)}
                disabled={loading}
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
          </form>
        </div>

        <div className="bg-white p-6 rounded shadow">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Colleges Name</h2>
          <ul className="space-y-2 max-h-[60vh] overflow-y-auto">
            {colleges.length === 0 ? (
              <li>No colleges added yet.</li>
            ) : (
              colleges.map((c) => (
                <li key={c._id} className="flex justify-between items-center bg-blue-100 p-3 rounded">
                  <span className="truncate max-w-[70%]">{c.collegeName}</span>
                  <button
                    onClick={() => handleDelete(c._id)}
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

export default Colleges;
