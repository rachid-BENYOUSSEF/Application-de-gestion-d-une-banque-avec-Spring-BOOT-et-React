// src/App.js
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import DashboardClient from "./pages/DashboardClient";
import DashboardAgent from "./pages/DashboardAgent";
import ChangerMotDePasseAgent from "./pages/ChangerMotDePasseAgent";
import ChangerMotDePasseClient from "./pages/ChangerMotDePasseClient";
import AjoutClient from "./pages/AjoutClient";
import NewCompte from "./pages/NewCompte";
import ListeClients from "./pages/ListeClients";
import ProtectedRoute from "./auth/ProtectedRoute";
import NouveauVirement from "./pages/NouveauVirement";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ================= ROUTE PUBLIQUE ================= */}
        <Route path="/login" element={<Login />} />

        {/* ================= CLIENT ================= */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute roles={["CLIENT"]}>
              <DashboardClient />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/virement" 
          element={
            <ProtectedRoute roles={["CLIENT"]}>
              <NouveauVirement />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/changer-mdp" 
          element={
            <ProtectedRoute roles={["CLIENT"]}>
              <ChangerMotDePasseClient />
            </ProtectedRoute>
          } 
        />

        {/* ================= AGENT GUICHET ================= */}
        <Route 
          path="/agent" 
          element={
            <ProtectedRoute roles={["AGENT_GUICHET"]}>
              <DashboardAgent />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/ajout-client" 
          element={
            <ProtectedRoute roles={["AGENT_GUICHET"]}>
              <AjoutClient />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/create-compte"
          element={
            <ProtectedRoute roles={["AGENT_GUICHET"]}>
              <NewCompte />
            </ProtectedRoute>
          }
        />

        <Route 
          path="/liste-clients"
          element={
            <ProtectedRoute roles={["AGENT_GUICHET"]}>
              <ListeClients />
            </ProtectedRoute>
          }
        />

        <Route 
          path="/changer-mdp-agent"
          element={
            <ProtectedRoute roles={["AGENT_GUICHET"]}>
              <ChangerMotDePasseAgent />
            </ProtectedRoute>
          }
        />

        {/* ================= REDIRECTION ================= */}
        <Route path="*" element={<Navigate to="/login" replace />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;