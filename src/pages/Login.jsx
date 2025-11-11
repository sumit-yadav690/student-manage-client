import React, { useState } from 'react';
import axios from 'axios';

const Login = () => {
  const [Username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [activeTab, setActiveTab] = useState('login'); // 'login', 'signup', 'reset'

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:8000/api/Login/insert', {
        Username,
        password
      });

      if (res.data.status === 0) {
        setUsername('');      // ✅ Clear username
        setPassword('');      // ✅ Clear password
      }
    } catch (err) {
      if (err.response?.status === 401) {
        alert("Incorrect username or password");
      } else {
        alert("Server error");
      }
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:8000/api/Login/insert', {
        Username,
        password
      });

      if (res.data.status === 0) {
        alert("Signup successful. Now you can login.");
        setUsername(' ');      // ✅ Clear username
        setPassword(' ');      // ✅ Clear password
        setActiveTab('login');
      } else {
        alert(res.data.message);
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
        newPassword
      });
      alert(res.data.message);
      setUsername('');
      setNewPassword('');
      setActiveTab('login');
    } catch (err) {
      if (err.response?.status === 404) {
        alert("User not found");
      } else {
        alert("Error resetting password");
      }
    }
  };

  return (
    <div className="max-w-sm mx-auto mt-10 bg-white p-6 shadow-md rounded-md">
      {/* Tab Buttons */}
      <div className="flex justify-between mb-6">
        
        <button onClick={() => {  setActiveTab('login');  setUsername('');  setPassword('');  setNewPassword('');  }}  className={`w-1/2 py-2 border-b-2 ${activeTab === 'login' ? 'border-blue-600 font-semibold text-blue-600' : 'border-gray-300 text-gray-600' }`} >
          Login
        </button>
        <button
          onClick={() => {
            setActiveTab('signup');
            setUsername('');
            setPassword('');
            setNewPassword('');
          }}
          className={`w-1/2 py-2 border-b-2 ${activeTab === 'signup' ? 'border-blue-600 font-semibold text-blue-600' : 'border-gray-300 text-gray-600'
            }`}
        >
          Signup
        </button>
      </div>

      {/* Login Form */}
      {activeTab === 'login' && (
        <form onSubmit={handleLogin}>
          <h2 className="text-xl font-semibold mb-4 text-center">Login</h2>
          <div className="mb-5">
            <label htmlFor="username" className="block mb-2 text-sm font-medium text-gray-900">
              Username
            </label>
            <input
              type="text"
              id="username"
              value={Username}
              onChange={(e) => setUsername(e.target.value)}
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg block w-full p-2.5"
              required
            />
          </div>
          <div className="mb-5">
            <label htmlFor="password" className="block mb-2 text-sm font-medium text-gray-900">
              Password
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg block w-full p-2.5"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Login
          </button>

          {/* Forgot Password Button */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('reset');
              setUsername('');
              setPassword('');
              setNewPassword('');
            }}
            className="mt-3 text-blue-600 underline text-sm w-full text-center"
          >
            Forgot Password?
          </button>
        </form>
      )}

      {/* Signup Form */}
      {activeTab === 'signup' && (
        <form onSubmit={handleSignup}>
          <h2 className="text-xl font-semibold mb-4 text-center">Signup</h2>
          <div className="mb-5">
            <label htmlFor="username-signup" className="block mb-2 text-sm font-medium text-gray-900">
              Username
            </label>
            <input
              type="text"
              id="username-signup"
              value={Username}
              onChange={(e) => setUsername(e.target.value)}
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg block w-full p-2.5"
              required
            />
          </div>
          <div className="mb-5">
            <label htmlFor="password-signup" className="block mb-2 text-sm font-medium text-gray-900">
              Password
            </label>
            <input
              type="password"
              id="password-signup"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg block w-full p-2.5"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
          >
            Signup
          </button>
        </form>
      )}

      {/* Reset Password Form */}
      {activeTab === 'reset' && (
        <form onSubmit={handleReset}>
          <h2 className="text-xl font-semibold mb-4 text-center">Reset Password</h2>
          <div className="mb-5">
            <label htmlFor="username-reset" className="block mb-2 text-sm font-medium text-gray-900">
              Username
            </label>
            <input
              type="text"
              id="username-reset"
              value={Username}
              onChange={(e) => setUsername(e.target.value)}
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg block w-full p-2.5"
              required
            />
          </div>
          <div className="mb-5">
            <label htmlFor="newPassword" className="block mb-2 text-sm font-medium text-gray-900">
              New Password
            </label>
            <input
              type="password"
              id="newPassword"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg block w-full p-2.5"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700"
          >
            Update Password
          </button>
        </form>
      )}
    </div>
  );
};

export default Login;



