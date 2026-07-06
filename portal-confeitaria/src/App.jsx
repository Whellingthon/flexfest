import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

// Importando as páginas
import Home from './Home';
import Login from './Login';
import Admin from './Admin'; // IMPORTANDO NOSSO NOVO CRUD

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        
        {/* Agora a rota admin carrega o nosso componente de CRUD completo */}
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;