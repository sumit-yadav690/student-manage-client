import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import img from '../assets/cartoon-students-math-class.png';
import logo from '../assets/logo2.png';

const Home = () => {
  const [showLogin, setShowLogin] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [Username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [activeTab, setActiveTab] = useState('login');

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:8000/api/Login/insert', { Username, password });
      if (res.data.status === 0) {
        alert("Login successful");
        setAuthenticated(true);
        setShowLogin(false);
        setPassword('');
      }
    } catch (err) {
      alert("Incorrect username or password");
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:8000/api/Login/insert', { Username, password });
      if (res.data.status === 0) {
        alert("Signup successful");
        setPassword('');
        setActiveTab('login');
      }
    } catch (err) {
      alert("Signup failed. Try a different username.");
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:8000/api/Login/reset-password', {
        Username,
        newPassword,
      });
      alert(res.data.message);
      setNewPassword('');
      setActiveTab('login');
    } catch (err) {
      alert("Error resetting password");
    }
  };

  return (
    <>
      {/* HEADER SECTION */}
      <div className="grid grid-cols-12">
        <div className="col-span-12 header text-white py-4 px-4">
          <div className="flex items-center justify-between">
            <div className="logo">
              <img src={logo} alt="Logo" />
            </div>
            <h1 className="text-center text-2xl lg:text-4xl flex-1">
              Students Management System
            </h1>
            <div className="ml-4 relative">
              <button
                onClick={() => setShowLogin(true)}
                type="button"
                className="inline-flex items-center justify-center p-2 w-10 h-10 text-sm text-gray-500 rounded-lg hover:bg-gray-100"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 17 14" xmlns="http://www.w3.org/2000/svg">
                  <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M1 1h15M1 7h15M1 13h15" />
                </svg>
              </button>

              {authenticated && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded shadow z-10">
                  <ul className="flex flex-col text-sm text-black py-2">
                    <li><Link to="/Profile" className="block px-4 py-2 hover:bg-gray-100">Profile</Link></li>
                    <li><Link to="/College" className="block px-4 py-2 hover:bg-gray-100">College</Link></li>
                    <li><Link to="/Course" className="block px-4 py-2 hover:bg-gray-100">Course</Link></li>
                    <li><Link to="/StudentDetails" className="block px-4 py-2 hover:bg-gray-100">Student Details</Link></li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* LOGIN/SIGNUP/RESET MODAL */}
      {showLogin && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white max-w-sm w-full p-6 rounded shadow-md relative">
            {/* Close Button - Top Right */}
            <button
              onClick={() => setShowLogin(false)}
              className="absolute top-3 right-3 bg-red-600 text-white w-8 h-8 rounded-full flex items-center justify-center hover:bg-red-700 text-2xl font-bold shadow-md"
            >
              ×
            </button>

            {/* Tab Buttons */}
            <div className="flex justify-between mb-6">
              <button
                onClick={() => setActiveTab('login')}
                className={`w-1/2 py-2 border-b-2 ${activeTab === 'login' ? 'border-blue-600 text-blue-600 font-semibold' : 'border-gray-300 text-gray-600'}`}
              >
                Login
              </button>
              <button
                onClick={() => setActiveTab('signup')}
                className={`w-1/2 py-2 border-b-2 ${activeTab === 'signup' ? 'border-blue-600 text-blue-600 font-semibold' : 'border-gray-300 text-gray-600'}`}
              >
                Signup
              </button>
            </div>

            {/* Login Form */}
            {activeTab === 'login' && (
              <form onSubmit={handleLogin}>
                <input type="text" value={Username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" className="mb-3 w-full p-2 border rounded" required />
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="mb-3 w-full p-2 border rounded" required />
                <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700">Login</button>
                <button type="button" onClick={() => setActiveTab('reset')} className="mt-2 w-full text-sm text-blue-600 underline">Forgot Password?</button>
              </form>
            )}

            {/* Signup Form */}
            {activeTab === 'signup' && (
              <form onSubmit={handleSignup}>
                <input type="text" value={Username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" className="mb-3 w-full p-2 border rounded" required />
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="mb-3 w-full p-2 border rounded" required />
                <button type="submit" className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700">Signup</button>
              </form>
            )}

            {/* Reset Form */}
            {activeTab === 'reset' && (
              <form onSubmit={handleReset}>
                <input type="text" value={Username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" className="mb-3 w-full p-2 border rounded" required />
                <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New Password" className="mb-3 w-full p-2 border rounded" required />
                <button type="submit" className="w-full bg-yellow-600 text-white py-2 rounded hover:bg-yellow-700">Update Password</button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* BODY SECTION */}
      <div className="grid lg:grid-cols-12 pt-12 main-body">
        <div className="col-span-12 lg:col-span-6">
          <div className="flex items-center justify-center">
            <div className="grad zoom-out-hover text-white text-3xl py-2 w-1/2 my-8 text-center"><Link to="/register">New Registration</Link></div>
          </div>
          <div className="flex items-center justify-center">
            <div className="grad zoom-out-hover text-white text-3xl py-2 w-1/2 my-8 text-center"><Link to="/certificate">Docs/Certificate Submission</Link></div>
          </div>
          <div className="flex items-center justify-center">
            <div className="grad zoom-out-hover text-white text-3xl py-2 w-1/2 my-8 text-center"><Link to="/Utrsheet">UTR Submission</Link></div>
          </div>
          <div className="flex items-center justify-center">
            <div className="grad zoom-out-hover text-white text-3xl py-2 w-1/2 my-8 text-center"><Link to="/Payment">Payment Receipt</Link></div>
          </div>
          <div className="flex items-center justify-center">
            <div className="grad zoom-out-hover text-white text-3xl py-2 w-1/2 my-8 text-center"><Link to="/student">Student Details</Link></div>
          </div>
        </div>
        <div className="col-span-12 lg:col-span-6 flex py-9 justify-center">
          <img className="homeimg" src={img} alt="Class Illustration" />
        </div>
      </div>
    </>
  );
};

export default Home;
