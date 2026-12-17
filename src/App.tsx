import { Route, Routes } from 'react-router-dom';
import HomePage from '@/pages/HomePage';
import CreatePage from '@/pages/CreatePage';
import LetterPage from '@/pages/LetterPage';
import NotFoundPage from '@/pages/NotFoundPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/create" element={<CreatePage />} />
      <Route path="/edit/:slug" element={<CreatePage />} />
      <Route path="/g/:slug" element={<LetterPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
