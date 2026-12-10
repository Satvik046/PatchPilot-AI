import AnalysisDetails from "./pages/AnalysisDetails";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import Repositories from "./pages/Repositories";
import IssueDetails from "./pages/IssueDetails";
import AnalysisHistory from "./pages/AnalysisHistory";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/history/:id" element={<AnalysisDetails />} />
        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/repositories" element={<Repositories />} />

        <Route
          path="/repositories/:owner/:repo/issues/:issueNumber"
          element={<IssueDetails />}
        />

        <Route path="/issues" element={<Navigate to="/repositories" replace />} />

        <Route path="/history" element={<AnalysisHistory />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
