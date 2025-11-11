
import './App.css'
import {Routes , Route} from 'react-router-dom'
import Home from './pages/Home'
import Registration from './pages/Registration'
import Students from './pages/Students'
import Certificatesubmission from './pages/Certificatesubmission'
import UTRsubmission from './pages/UTRsubmission'
import Profile from './pages/Profile'
import Colleges from './pages/College'
import Courses from './pages/Course'
import StudentsDetail from './pages/StudentsDetail'
import ReceiptForm from './pages/Payment'




function App() {

  return (
    <>
     <Routes>
       <Route path='/' element={<Home/>} />
       <Route path='/register' element={<Registration/>}/>
       <Route path='/student' element={<Students/>} />
       <Route path='/certificate' element={<Certificatesubmission/>}/>
       <Route path='/Utrsheet' element={<UTRsubmission/>}/>
       <Route path='/Profile' element={<Profile/>}/>
       <Route path='/College' element={<Colleges/>}/>
       <Route path='/Course' element={<Courses/>}/>
       <Route path='/StudentDetails' element={<StudentsDetail/>}/>
       <Route path='/Payment' element={<ReceiptForm/>}/>
     </Routes>
    </>
  )
}

export default App
