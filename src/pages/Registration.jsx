import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ArrowLeftIcon } from '@heroicons/react/24/solid';

const Registration = () => {
  const [colleges, setColleges] = useState([]);
  const [courses, setCourses] = useState([]);

  const fetchColleges = () => {
    axios.get('http://localhost:8000/api/college/list')
      .then(res => {
        if (res.data.status === 0) {
          setColleges(res.data.colleges);
        }
      })
      .catch(() => {
        setColleges([]);
      });
  };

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
    fetchColleges();
    fetchCourses();
  }, []);

  const saveRegistration = async (e) => {
    e.preventDefault();
    alert("Registration form saved");

    const formData = new FormData();
    formData.append("firstName", e.target.firstName.value);
    formData.append("lastName", e.target.lastName.value);
    formData.append("fatherName", e.target.fatherName.value);
    formData.append("email", e.target.email.value);
    formData.append("course", e.target.course.value);
    formData.append("institute", e.target.institute.value);
    formData.append("admissionDate", e.target.admissionDate.value);
    formData.append("referenceName", e.target.referenceName.value);
    formData.append("referenceNo", e.target.referenceNo.value);
    formData.append("tenMarksheet", e.target.tenMarksheet.files[0]);
    formData.append("interMarksheet", e.target.interMarksheet.files[0]);
    formData.append("graduationMarksheet", e.target.graduationMarksheet.files[0]);
    formData.append("sign", e.target.sign.files[0]);

    try {
      const response = await axios.post('http://localhost:8000/api/registration/insert', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      console.log(response.data);
    } catch (error) {
      console.error("Error while submitting the form", error);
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
        Students Registration
      </div>

      <form onSubmit={saveRegistration} encType="multipart/form-data" className="max-w-4xl mx-auto bg-white p-6 mt-8 shadow-lg rounded-lg">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-gray-700 font-semibold mb-2">First Name</label>
            <input type="text" name="firstName" placeholder="First Name" className="w-full p-2 border border-gray-300 rounded" required />
          </div>
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Last Name</label>
            <input type="text" name="lastName" placeholder="Last Name" className="w-full p-2 border border-gray-300 rounded" required />
          </div>

          <div className="md:col-span-2">
            <label className="block text-gray-700 font-semibold mb-2">Father's Name</label>
            <input type="text" name="fatherName" placeholder="Father Name" className="w-full p-2 border border-gray-300 rounded" required />
          </div>

          <div className="md:col-span-2">
            <label className="block text-gray-700 font-semibold mb-2">Email</label>
            <input type="email" name="email" placeholder="abc@gmail.com" className="w-full p-2 border border-gray-300 rounded" required />
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2">Course</label>
            <select name="course" className="w-full p-2 border border-gray-300 rounded">
              <option>Select Course</option>
              {courses.map(course => (
                <option key={course._id} value={course.courseName}>{course.courseName}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2">Institute</label>
            <select name="institute" className="w-full p-2 border border-gray-300 rounded">
              <option>Select Institute</option>
              {colleges.map(college => (
                <option key={college._id} value={college.collegeName}>{college.collegeName}</option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-gray-700 font-semibold mb-2">Admission Date</label>
            <input type="date" name="admissionDate" className="w-full p-2 border border-gray-300 rounded" required />
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2">10th Marksheet</label>
            <input type="file" name="tenMarksheet" className="w-full" required />
          </div>
          <div>
            <label className="block text-gray-700 font-semibold mb-2">12th Marksheet</label>
            <input type="file" name="interMarksheet" className="w-full" required />
          </div>
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Graduation Marksheet</label>
            <input type="file" name="graduationMarksheet" className="w-full" required />
          </div>
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Signature</label>
            <input type="file" name="sign" className="w-full" required />
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2">Reference Name</label>
            <input type="text" name="referenceName" className="w-full p-2 border border-gray-300 rounded" required />
          </div>
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Reference No</label>
            <input type="number" name="referenceNo" className="w-full p-2 border border-gray-300 rounded" required />
          </div>
        </div>

        <div className="mt-6 text-center">
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded shadow">Submit</button>
        </div>
      </form>
    </>
  );
};

export default Registration;
