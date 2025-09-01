import React, { useState } from 'react';
import './App.css';
import Sidebar from './Sidebar'
import Chat from './Chat'
import { BrowserRouter as Router, Routes, Route, Link, useParams } from "react-router-dom";
import Login from './Login'
import { useStateValue } from './StateProvider';

function App() {
  const stateValue = useStateValue();
  
  // Add safety check
  if (!stateValue) {
    return <div>Loading...</div>;
  }
  
  const [{ user }, dispatch] = stateValue;

  return (
    <div className="app">
      {!user ? (
        <Login />
      ) : (
        <div className='app__body'>
          <Router>
            <Sidebar />
            <Routes>
              <Route path="/rooms/:roomId" element={<Chat />} />
              <Route path="/" element={<Chat />} />
            </Routes>
          </Router>   
        </div>
      )}
    </div>
  );
}

export default App;