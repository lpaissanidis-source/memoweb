import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Memotest from './pages/Memotest';
import Secuencia from './pages/Secuencia';
import Palabras from './pages/Palabras';
import Caras from './pages/Caras';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/memotest" element={<Memotest />} />
        <Route path="/secuencia" element={<Secuencia />} />
        <Route path="/palabras" element={<Palabras />} />
        <Route path="/caras" element={<Caras />} />
      </Routes>
    </BrowserRouter>
  );
}
