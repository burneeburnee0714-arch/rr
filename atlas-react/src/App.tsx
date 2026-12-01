import { Routes, Route } from "react-router-dom";
import Layout from "./components/layout";
import MyTasks from "./pages/MyTasks";
import Dashboard from "./pages/dashboard";
import Projects from "./pages/Projects";
import Tasks from "./pages/Tasks";
import Calendar from "./pages/Calendar";
import Analytics from "./pages/Analytics";
import Team from "./pages/Team";
import Files from "./pages/Files";
import Integrations from "./pages/Integrations";
import Settings from "./pages/Settings";
import ProjectDetail from "./pages/ProjectDetail";
import Activity from "./pages/Activity";
import Login from "./pages/Login";
import RequireAuth from "./components/RequireAuth";
import Register from "./pages/Register";

const Page = ({ title }: { title: string }) => <h1>{title}</h1>;

export default function App() {
  return (
    <Routes>
  <Route path="/login" element={<Login />} />
  <Route path="/register" element={<Register />} />
  <Route element={<RequireAuth />}>
    <Route element={<Layout />}>
      <Route path="/" element={<MyTasks />} />
      <Route path="/overview" element={<Dashboard />} />
      <Route path="/activity" element={<Activity />} />
      <Route path="/projects" element={<Projects />} />
      <Route path="/projects/:id" element={<ProjectDetail />} />
      <Route path="/tasks" element={<Tasks />} />
      <Route path="/calendar" element={<Calendar />} />
      <Route path="/analytics" element={<Analytics />} />
      <Route path="/team" element={<Team />} />
      <Route path="/files" element={<Files />} />
      <Route path="/integrations" element={<Integrations />} />
      <Route path="/settings" element={<Settings />} />
    </Route>
  </Route>
</Routes>
    
  );
}
