// src/pages/DashboardAgent.js
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { logout } from "../api/api";

function DashboardAgent() {
  const navigate = useNavigate();
  const [agentInfo, setAgentInfo] = useState({
    prenom: "",
    nom: "",
    email: ""
  });

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
    const login = localStorage.getItem("login");

    if (storedUser.prenom) {
      setAgentInfo({
        prenom: storedUser.prenom,
        nom: storedUser.nom || "",
        email: storedUser.email || ""
      });
    } else if (login) {
      // Utiliser le login comme prénom par défaut si aucune info stockée
      const formattedName = login.charAt(0).toUpperCase() + login.slice(1);
      setAgentInfo({
        prenom: formattedName,
        nom: "",
        email: ""
      });
    } else {
      setAgentInfo({
        prenom: "Agent",
        nom: "",
        email: ""
      });
    }
  }, []);

  const displayName = agentInfo.prenom || "Agent";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const menuItems = [
    {
      title: "Ajouter un client",
      description: "Créer un nouveau compte client",
      icon: "👤",
      gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      action: () => navigate("/ajout-client")
    },
    {
      title: "Créer un compte bancaire",
      description: "Ouvrir un nouveau compte",
      icon: "🏦",
      gradient: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
      action: () => navigate("/create-compte")
    },
    {
      title: "Liste des clients",
      description: "Consulter tous les clients",
      icon: "📋",
      gradient: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
      action: () => navigate("/liste-clients")
    },
    {
      title: "Changer mon mot de passe",
      description: "Modifier mes identifiants",
      icon: "🔒",
      gradient: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
      action: () => navigate("/changer-mdp-agent")
    }
  ];

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      padding: "40px 20px",
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    }}>
      <div style={{ maxWidth: "1000px", margin: "0 auto" }}>

        {/* Logo Banque */}
        <div style={{
          backgroundColor: "rgba(255,255,255,0.95)",
          borderRadius: "12px",
          padding: "12px 24px",
          marginBottom: "20px",
          display: "flex",
          justifyContent: "center",
          gap: "12px",
          alignItems: "center"
        }}>
          <span style={{ fontSize: "20px", fontWeight: 700 }}>
            Fatimaezzahrae & Sondos
          </span>
          <span style={{ fontSize: "22px", fontWeight: 700, color: "#667eea" }}>
            Bank
          </span>
        </div>

        {/* En-tête */}
        <div style={{
          backgroundColor: "white",
          borderRadius: "20px",
          padding: "40px",
          marginBottom: "30px",
          boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
          position: "relative",
          textAlign: "center"
        }}>

          {/* Badge + Déconnexion */}
          <div style={{
            position: "absolute",
            top: "20px",
            right: "20px",
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            gap: "10px"
          }}>
            <div style={{
              padding: "8px 16px",
              background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
              color: "white",
              borderRadius: "20px",
              fontSize: "12px",
              fontWeight: "600"
            }}>
              AGENT DE GUICHET
            </div>

            <button
              onClick={handleLogout}
              style={{
                padding: "10px 20px",
                background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
                color: "white",
                border: "none",
                borderRadius: "12px",
                cursor: "pointer",
                fontSize: "13px",
                fontWeight: "600",
                display: "flex",
                alignItems: "center",
                gap: "6px"
              }}
            >
              🚪 Se déconnecter
            </button>
          </div>

          {/* Avatar */}
          <div style={{
            width: "80px",
            height: "80px",
            borderRadius: "50%",
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            margin: "0 auto 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "40px",
            color: "white"
          }}>
            👔
          </div>

          <h1 style={{ fontSize: "32px", marginBottom: "10px" }}>
            Bienvenue {displayName}
          </h1>

          <p style={{ color: "#718096" }}>
            Espace Agent de Guichet
          </p>

        </div>

        {/* Actions */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "20px"
        }}>
          {menuItems.map((item, index) => (
            <div
              key={index}
              onClick={item.action}
              style={{
                background: "white",
                borderRadius: "20px",
                padding: "30px",
                cursor: "pointer",
                boxShadow: "0 10px 30px rgba(0,0,0,0.1)"
              }}
            >
              <div style={{
                width: "60px",
                height: "60px",
                borderRadius: "15px",
                background: item.gradient,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "30px",
                marginBottom: "20px"
              }}>
                {item.icon}
              </div>
              <h3>{item.title}</h3>
              <p style={{ color: "#718096" }}>{item.description}</p>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}

export default DashboardAgent;
