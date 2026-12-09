import IssueDetails from "./pages/IssueDetails";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import Repositories from "./pages/Repositories";
function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route
  path="/repositories/:owner/:repo/issues/:issueNumber"
  element={<IssueDetails />}
/>
                <Route path="/repositories" element={<Repositories />} />
                <Route path="/" element={<Landing />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="*" element={<Navigate to="/" />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;