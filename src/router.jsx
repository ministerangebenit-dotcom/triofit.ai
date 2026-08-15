import { Routes, Route } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import Landing from "./pages/Landing";
import NameEntry from "./pages/NameEntry";
import GoalScreen from "./pages/GoalScreen";
import Conversation from "./pages/Conversation";
import About from "./pages/About";
import RegisterStore from "./pages/RegisterStore";
import YourFits from "./pages/YourFits";
import Memorial from "./pages/Memorial";
import StoreLogin from "./pages/StoreLogin";
import StoreConsole from "./pages/StoreConsole";
import Wardrobe from "./pages/Wardrobe";
import BodyAssessment from "./pages/BodyAssessment";


export default function Router() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/name" element={<NameEntry />} />
        <Route path="/goal" element={<GoalScreen />} />
        <Route path="/conversation" element={<Conversation />} />
        <Route path="/about" element={<About />} />
        <Route path="/register-store" element={<RegisterStore />} />
        <Route path="/yourfits" element={<YourFits />} />
        <Route path="/memorial" element={<Memorial />} />
        <Route path="/store/login" element={<StoreLogin />} />
        <Route path="/store/console" element={<StoreConsole />} />
        <Route path="/wardrobe" element={<Wardrobe />} />
        <Route path="/body-assessment" element={<BodyAssessment />} />
      </Route>
    </Routes>
  );
}
