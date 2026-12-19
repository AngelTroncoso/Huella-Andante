import { BrowserRouter, Route, Routes } from "react-router-dom";
import { HeritageProvider } from "./contexts/HeritageContext";
import TopNav from "./components/TopNav";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import MapPage from "./pages/MapPage";
import RoutesPage from "./pages/RoutesPage";
import StoriesPage from "./pages/StoriesPage";
import StoryDetailPage from "./pages/StoryDetailPage";
import ChatPage from "./pages/ChatPage";
import InvestmentPage from "./pages/InvestmentPage";
import VisitHuechurabaPage from "./pages/VisitHuechurabaPage";
import ProfilePage from "./pages/ProfilePage";

export default function App() {
  return (
    <HeritageProvider>
      <BrowserRouter>
        <div className="flex min-h-screen flex-col bg-[#F7F9FC] text-[#101D35]">
          <TopNav />
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/map" element={<MapPage />} />
              <Route path="/routes" element={<RoutesPage />} />
              <Route path="/stories" element={<StoriesPage />} />
              <Route path="/story/:id" element={<StoryDetailPage />} />
              <Route path="/chat/:id" element={<ChatPage />} />
              <Route path="/visita" element={<VisitHuechurabaPage />} />
              <Route path="/inversion" element={<InvestmentPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </div>
          <Footer />
        </div>
      </BrowserRouter>
    </HeritageProvider>
  );
}
