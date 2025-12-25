// src/pages/CreateCompte.js
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createCompte, getClientByLogin } from "../api/api";

function CreateCompte() {
  const navigate = useNavigate();
  const [login, setLogin] = useState("");
  const [rib, setRib] = useState("");
  const [client, setClient] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);

  const handleSearchClient = async () => {
    if (!login.trim()) {
      setError("Veuillez entrer un login");
      return;
    }

    setError("");
    setSearchLoading(true);

    try {
      const clientData = await getClientByLogin(login.trim());
      setClient(clientData);
      setSuccess(`Client trouvé : ${clientData.prenom} ${clientData.nom}`);
    } catch (err) {
      setError(err.response?.data?.message || "Client non trouvé");
      setClient(null);
    } finally {
      setSearchLoading(false);
    }
  };

  const handleRibChange = (e) => {
    const value = e.target.value;
    const numbersOnly = value.replace(/\D/g, "");
    const limited = numbersOnly.slice(0, 24);
    setRib(limited);
  };

  const formatRibDisplay = (ribValue) => {
    if (!ribValue) return "";
    return ribValue.match(/.{1,4}/g)?.join(" ") || ribValue;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!client) {
      setError("Veuillez d'abord rechercher un client");
      return;
    }

    if (!rib || rib.length !== 24) {
      setError("Le RIB doit contenir exactement 24 chiffres");
      return;
    }

    setLoading(true);

    try {
      const response = await createCompte({ login: login.trim(), rib });
      setSuccess(`Compte bancaire créé avec succès ! RIB: ${formatRibDisplay(response.rib)}`);
      setTimeout(() => {
        setLogin("");
        setRib("");
        setClient(null);
        setSuccess("");
      }, 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de la création du compte");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      padding: "40px 20px",
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    }}>
      <div style={{ maxWidth: "800px", margin: "0 auto" }}>
        {/* Logo/Nom de la Banque */}
        <div style={{
          backgroundColor: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(10px)",
          borderRadius: "12px",
          padding: "12px 24px",
          marginBottom: "20px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "12px",
          border: "1px solid rgba(102, 126, 234, 0.1)"
        }}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L2 7V9H22V7L12 2Z" fill="#667eea"/>
            <path d="M4 10H6V18H4V10Z" fill="#667eea"/>
            <path d="M9 10H11V18H9V10Z" fill="#667eea"/>
            <path d="M13 10H15V18H13V10Z" fill="#667eea"/>
            <path d="M18 10H20V18H18V10Z" fill="#667eea"/>
            <path d="M2 19H22V21H2V19Z" fill="#667eea"/>
          </svg>
          <span style={{
            fontSize: "20px",
            fontWeight: "700",
            color: "#1a202c",
            letterSpacing: "-0.5px"
          }}>
            Fatimaezzahrae & Sondos
          </span>
          <span style={{
            fontSize: "22px",
            fontWeight: "700",
            color: "#667eea",
            letterSpacing: "0.5px"
          }}>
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
          textAlign: "center"
        }}>
          <div style={{
            width: "80px",
            height: "80px",
            background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
            borderRadius: "50%",
            margin: "0 auto 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "40px",
            boxShadow: "0 10px 30px rgba(16, 185, 129, 0.3)"
          }}>
            🏦
          </div>
          <h1 style={{
            margin: "0 0 10px 0",
            fontSize: "32px",
            color: "#1a202c",
            fontWeight: "700"
          }}>
            Nouveau Compte Bancaire
          </h1>
          <p style={{ margin: 0, color: "#718096", fontSize: "16px" }}>
            Créez un compte pour un client existant
          </p>
        </div>

        {/* Messages */}
        {error && (
          <div style={{
            backgroundColor: "#fee",
            border: "1px solid #fcc",
            color: "#c33",
            padding: "16px 20px",
            borderRadius: "15px",
            marginBottom: "25px",
            fontSize: "15px",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            boxShadow: "0 4px 15px rgba(239, 68, 68, 0.2)"
          }}>
            <span style={{ fontSize: "24px" }}>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div style={{
            backgroundColor: "#d4edda",
            border: "1px solid #c3e6cb",
            color: "#155724",
            padding: "16px 20px",
            borderRadius: "15px",
            marginBottom: "25px",
            fontSize: "15px",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            boxShadow: "0 4px 15px rgba(16, 185, 129, 0.2)"
          }}>
            <span style={{ fontSize: "24px" }}>✅</span>
            <span>{success}</span>
          </div>
        )}

        {/* Recherche du client */}
        <div style={{
          backgroundColor: "white",
          borderRadius: "20px",
          padding: "30px",
          marginBottom: "25px",
          boxShadow: "0 10px 40px rgba(0,0,0,0.1)"
        }}>
          <h3 style={{
            margin: "0 0 20px 0",
            fontSize: "18px",
            color: "#1a202c",
            fontWeight: "600",
            display: "flex",
            alignItems: "center",
            gap: "10px"
          }}>
            <span style={{ fontSize: "24px" }}>🔍</span>
            Étape 1 : Identifier le client
          </h3>

          <div style={{ display: "flex", gap: "12px", alignItems: "flex-end" }}>
            <div style={{ flex: 1 }}>
              <label style={{
                display: "block",
                marginBottom: "8px",
                color: "#4a5568",
                fontSize: "14px",
                fontWeight: "500"
              }}>
                Login du client *
              </label>
              <input
                type="text"
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSearchClient();
                  }
                }}
                placeholder="Ex: jdupont"
                disabled={searchLoading}
                style={{
                  width: "100%",
                  padding: "14px",
                  fontSize: "15px",
                  border: "2px solid #e2e8f0",
                  borderRadius: "10px",
                  boxSizing: "border-box",
                  outline: "none",
                  transition: "all 0.3s"
                }}
                onFocus={(e) => e.target.style.borderColor = "#10b981"}
                onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
              />
            </div>

            <button
              type="button"
              onClick={handleSearchClient}
              disabled={searchLoading}
              style={{
                padding: "14px 28px",
                fontSize: "15px",
                fontWeight: "600",
                background: searchLoading ? "#cbd5e0" : "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                color: "white",
                border: "none",
                borderRadius: "10px",
                cursor: searchLoading ? "not-allowed" : "pointer",
                boxShadow: searchLoading ? "none" : "0 4px 15px rgba(59, 130, 246, 0.4)",
                transition: "all 0.3s"
              }}
            >
              {searchLoading ? "⏳" : "🔍 Rechercher"}
            </button>
          </div>

          {client && (
            <div style={{
              marginTop: "20px",
              padding: "18px",
              background: "linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)",
              borderRadius: "12px",
              display: "flex",
              alignItems: "center",
              gap: "15px"
            }}>
              <div style={{
                width: "50px",
                height: "50px",
                backgroundColor: "#10b981",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "24px",
                color: "white",
                flexShrink: 0
              }}>
                ✓
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: "16px", fontWeight: "600", color: "#065f46", marginBottom: "4px" }}>
                  {client.prenom} {client.nom}
                </div>
                <div style={{ fontSize: "14px", color: "#047857" }}>
                  📧 {client.email}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Formulaire de création */}
        <form onSubmit={handleSubmit}>
          <div style={{
            backgroundColor: "white",
            borderRadius: "20px",
            padding: "30px",
            marginBottom: "25px",
            boxShadow: "0 10px 40px rgba(0,0,0,0.1)",
            opacity: client ? 1 : 0.5,
            pointerEvents: client ? "auto" : "none"
          }}>
            <h3 style={{
              margin: "0 0 20px 0",
              fontSize: "18px",
              color: "#1a202c",
              fontWeight: "600",
              display: "flex",
              alignItems: "center",
              gap: "10px"
            }}>
              <span style={{ fontSize: "24px" }}>💳</span>
              Étape 2 : Informations du compte
            </h3>

            <label style={{
              display: "block",
              marginBottom: "8px",
              color: "#4a5568",
              fontSize: "14px",
              fontWeight: "500"
            }}>
              RIB (24 chiffres) *
            </label>
            <input
              type="text"
              value={formatRibDisplay(rib)}
              onChange={handleRibChange}
              placeholder="0000 0000 0000 0000 0000 0000"
              disabled={!client || loading}
              style={{
                width: "100%",
                padding: "14px",
                fontSize: "18px",
                border: "2px solid #e2e8f0",
                borderRadius: "10px",
                boxSizing: "border-box",
                fontFamily: "monospace",
                letterSpacing: "2px",
                outline: "none",
                transition: "all 0.3s",
                backgroundColor: client ? "white" : "#f7fafc"
              }}
              onFocus={(e) => e.target.style.borderColor = "#10b981"}
              onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
            />
            
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: "10px"
            }}>
              <small style={{ color: "#718096", fontSize: "13px" }}>
                {rib.length}/24 chiffres
              </small>
              {rib.length === 24 && (
                <small style={{ color: "#10b981", fontSize: "13px", fontWeight: "600" }}>
                  ✓ Complet
                </small>
              )}
            </div>

            <div style={{
              marginTop: "20px",
              padding: "15px",
              backgroundColor: "#fffbeb",
              borderRadius: "10px",
              fontSize: "13px",
              color: "#92400e",
              display: "flex",
              alignItems: "center",
              gap: "10px",
              border: "1px solid #fde68a"
            }}>
              <span style={{ fontSize: "18px" }}>ℹ️</span>
              <span>Le compte sera créé avec le statut <strong>"OUVERT"</strong></span>
            </div>
          </div>

          {/* Boutons */}
          <div style={{ display: "flex", gap: "15px", marginBottom: "25px" }}>
            <button
              type="submit"
              disabled={loading || !client || rib.length !== 24}
              style={{
                flex: 1,
                padding: "18px",
                fontSize: "17px",
                fontWeight: "600",
                background: loading || !client || rib.length !== 24
                  ? "#cbd5e0"
                  : "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                color: "white",
                border: "none",
                borderRadius: "12px",
                cursor: loading || !client || rib.length !== 24 ? "not-allowed" : "pointer",
                boxShadow: loading || !client || rib.length !== 24 ? "none" : "0 6px 20px rgba(16, 185, 129, 0.4)",
                transition: "all 0.3s"
              }}
            >
              {loading ? (
                <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
                  <span style={{
                    width: "18px",
                    height: "18px",
                    border: "2px solid white",
                    borderTopColor: "transparent",
                    borderRadius: "50%",
                    animation: "spin 0.8s linear infinite"
                  }}></span>
                  Création...
                </span>
              ) : (
                "✓ Créer le compte"
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate("/agent")}
              style={{
                flex: 1,
                padding: "18px",
                fontSize: "17px",
                fontWeight: "600",
                backgroundColor: "#e2e8f0",
                color: "#4a5568",
                border: "none",
                borderRadius: "12px",
                cursor: "pointer",
                transition: "all 0.3s"
              }}
            >
              ✕ Annuler
            </button>
          </div>

          {/* Règles de gestion */}
          <div style={{
            backgroundColor: "white",
            borderRadius: "20px",
            padding: "25px",
            boxShadow: "0 10px 40px rgba(0,0,0,0.1)"
          }}>
            <h4 style={{
              margin: "0 0 15px 0",
              fontSize: "16px",
              color: "#1a202c",
              fontWeight: "600",
              display: "flex",
              alignItems: "center",
              gap: "8px"
            }}>
              <span style={{ fontSize: "20px" }}>📋</span>
              Règles de gestion
            </h4>
            <ul style={{
              margin: 0,
              paddingLeft: "20px",
              color: "#4a5568",
              fontSize: "14px",
              lineHeight: "1.8"
            }}>
              <li>Le login doit correspondre à un client existant</li>
              <li>Le RIB doit contenir exactement 24 chiffres</li>
              <li>Le compte est créé avec le statut "OUVERT"</li>
            </ul>
          </div>
        </form>

        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    </div>
  );
}

export default CreateCompte;