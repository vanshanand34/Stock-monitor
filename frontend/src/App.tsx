// src/App.tsx
import React, { useState } from "react";
import AuthScreen from "./components/AuthScreen.tsx";
import Dashboard from "./components/Dashboard.tsx";

export default function App() {
  const [user, setUser] = useState<string | null>(null);
  if (!user) return <AuthScreen onLogin={setUser} />;
  return <Dashboard user={user} onLogout={() => setUser(null)} />;
}

// import React, { useEffect, useState } from 'react';
// import { BrowserRouter, Route, Routes, useNavigate } from 'react-router-dom';
// import RegisterPage from './register.tsx';
// import LoginPage from './login.tsx';
// import LogoutPage from './pages/Logout.tsx';
// import HomePage from './pages/HomePage.tsx';

// const App: React.FC = () => {
//   return (
//     <BrowserRouter>
//       <Routes>
//         <Route path="/" element={<HomePage />} /> {/* Home page component */}
//         <Route path="/register" element={<RegisterPage />} /> {/* About page component */}
//         <Route path="/login" element={<LoginPage />} /> {/* Catch-all route for unmatched URLs */}
//         <Route path="/logout" element={<LogoutPage />} />
//       </Routes>
//     </BrowserRouter>
//   );
// };

// export default App;
