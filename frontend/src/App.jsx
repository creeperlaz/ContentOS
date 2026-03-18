import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/layout/Sidebar';
import Today from './pages/Today';
import IdeaBank from './pages/IdeaBank';
import WeeklyPlan from './pages/WeeklyPlan';
import Generate from './pages/Generate';

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex h-screen overflow-hidden bg-[#0a0a0a]">
        <Sidebar />
        <main className="flex-1 overflow-y-auto">
          <Routes>
            <Route path="/"         element={<Today />} />
            <Route path="/ideas"    element={<IdeaBank />} />
            <Route path="/week"     element={<WeeklyPlan />} />
            <Route path="/generate" element={<Generate />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
