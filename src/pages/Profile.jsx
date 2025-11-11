import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ArrowLeftIcon } from '@heroicons/react/24/solid';


const Profile = () => {
  const [form, setForm] = useState({
    nameOfCompany: '',
    address: '',
    contactNo: '',
    email: ''
  });
  const [signatureFile, setSignatureFile] = useState(null);
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchProfiles = () => {
    axios.get('http://localhost:8000/api/profile/list')
      .then(res => {
        if (res.data.status === 0) setProfiles(res.data.profiles);
      });
  };

  useEffect(() => {
    fetchProfiles();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setSignatureFile(e.target.files[0]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);

    const data = new FormData();
    data.append('nameOfCompany', form.nameOfCompany);
    data.append('address', form.address);
    data.append('contactNo', form.contactNo);
    data.append('email', form.email);
    if (signatureFile) data.append('signature', signatureFile);

    axios.post('http://localhost:8000/api/profile/create', data, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }).then(res => {
      if (res.data.status === 0) {
        setForm({ nameOfCompany: '', address: '', contactNo: '', email: '' });
        setSignatureFile(null);
        fetchProfiles();
      }
    }).finally(() => setLoading(false));
  };

  const handleDelete = (id) => {
    if (!window.confirm("Are you sure you want to delete this profile?")) return;
    axios.delete(`http://localhost:8000/api/profile/delete/${id}`)
      .then(() => fetchProfiles());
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
        Profile
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-4 max-w-7xl mx-auto">
        <div className="bg-white p-6 rounded shadow">
          <h2 className="text-lg font-bold mb-4">Add Profile</h2>
          <form onSubmit={handleSubmit} className="space-y-4" encType="multipart/form-data">
            {['nameOfCompany', 'address', 'contactNo', 'email'].map((field) => (
              <input
                key={field}
                name={field}
                placeholder={field.replace(/([A-Z])/g, ' $1')}
                value={form[field]}
                onChange={handleChange}
                className="block w-full p-2 border rounded"
                required
              />
            ))}

            <div>
              <label className="block mb-1 font-medium">Signature (Image Upload)</label>
              <input type="file" accept="image/*" onChange={handleFileChange} required />
            </div>

            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded w-full sm:w-auto"
              disabled={loading}
            >
              {loading ? "Submitting..." : "Submit"}
            </button>
          </form>
        </div>

        <div className="bg-white p-6 rounded shadow">
          <h2 className="text-lg font-bold mb-4">Profile List</h2>
          <ul className="space-y-4 max-h-[70vh] overflow-y-auto">
            {profiles.length === 0 ? (
              <li>No profiles available.</li>
            ) : (
              profiles.map(profile => (
                <li key={profile._id} className="flex flex-col md:flex-row justify-between items-start md:items-center border p-3 bg-blue-100 rounded">
                  <div className="flex-1">
                    <p><strong>Company:</strong> {profile.nameOfCompany}</p>
                    <p><strong>Address:</strong> {profile.address}</p>
                    <p><strong>Contact:</strong> {profile.contactNo}</p>
                    <p><strong>Email:</strong> {profile.email}</p>
                    {profile.signature && (
                      <img
                        src={`http://localhost:8000/uploads/signatures/${profile.signature}`}
                        alt="Signature"
                        className="mt-2 max-w-xs max-h-24 object-contain border"
                      />
                    )}
                  </div>
                  <button
                    onClick={() => handleDelete(profile._id)}
                    className="text-white bg-blue-600 px-4 py-2 mt-4 md:mt-0 md:ml-4 rounded hover:bg-blue-700"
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

export default Profile;
