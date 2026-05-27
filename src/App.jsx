import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import CourtDetail from './pages/CourtDetail';
import MyBookings from './pages/MyBookings';
import Login from './pages/Login';
import Register from './pages/Register';
import Social from './pages/Social';

export default function App() {
  const appContainerStyle = {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    backgroundColor: 'var(--bg-primary)',
  };

  const mainContentStyle = {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
  };

  return (
    <div style={appContainerStyle}>
      {/* Top sticky navigation bar */}
      <Navbar />

      {/* Main router layout container */}
      <main style={mainContentStyle}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/court/:id" element={<CourtDetail />} />
          <Route path="/bookings" element={<MyBookings />} />
          <Route path="/social" element={<Social />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </main>

      {/* Global page footer */}
      <Footer />
    </div>
  );
}
