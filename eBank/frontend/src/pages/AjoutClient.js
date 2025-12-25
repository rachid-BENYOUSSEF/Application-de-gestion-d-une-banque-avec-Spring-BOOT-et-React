// src/pages/AjoutClient.js
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createClient } from "../api/api";

function AjoutClient() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nom: "",
    prenom: "",
    numeroIdentite: "",
    dateNaissance: "",
    email: "",
    adresse: ""
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
    setSuccess("");
  };

  const validateForm = () => {
    if (!formData.nom || !formData.prenom || !formData.numeroIdentite || 
        !formData.dateNaissance || !formData.email || !formData.adresse) {
      setError("Tous les champs sont obligatoires");
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError("Format d'email invalide");
      return false;
    }

    if (formData.numeroIdentite.length < 5) {
      setError("Le numéro d'identité doit contenir au moins 5 caractères");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await createClient(formData);
      setSuccess(`Client créé avec succès ! Login: ${response.login}. Un email a été envoyé au client.`);
      setFormData({ nom:"", prenom:"", numeroIdentite:"", dateNaissance:"", email:"", adresse:"" });
      setTimeout(() => navigate("/agent"), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de la création du client");
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { name: "nom", label: "Nom", type: "text", placeholder: "Dupont" },
    { name: "prenom", label: "Prénom", type: "text", placeholder: "Jean" },
    { name: "numeroIdentite", label: "Numéro d'identité", type: "text", placeholder: "AB123456" },
    { name: "dateNaissance", label: "Date de naissance", type: "date" },
    { name: "email", label: "Email", type: "email", placeholder: "jean.dupont@email.com" },
    { name: "adresse", label: "Adresse", type: "textarea", placeholder: "123 Rue Exemple, Ville" }
  ];

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      padding: "40px 20px",
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    }}>
      <div style={{ maxWidth: "700px", margin: "0 auto" }}>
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
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            borderRadius: "50%",
            margin: "0 auto 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "40px",
            boxShadow: "0 10px 30px rgba(102, 126, 234, 0.3)"
          }}>
            👤
          </div>
          <h1 style={{
            margin: "0 0 10px 0",
            fontSize: "32px",
            color: "#1a202c",
            fontWeight: "700"
          }}>
            Nouveau Client
          </h1>
          <p style={{ margin: 0, color: "#718096", fontSize: "16px" }}>
            Créez un compte client sécurisé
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
            alignItems: "flex-start",
            gap: "12px",
            boxShadow: "0 4px 15px rgba(16, 185, 129, 0.2)"
          }}>
            <span style={{ fontSize: "24px" }}>✅</span>
            <span>{success}</span>
          </div>
        )}

        {/* Formulaire */}
        <form onSubmit={handleSubmit}>
          <div style={{
            backgroundColor: "white",
            borderRadius: "20px",
            padding: "35px",
            marginBottom: "25px",
            boxShadow: "0 10px 40px rgba(0,0,0,0.1)"
          }}>
            {fields.map((field, index) => (
              <div key={field.name} style={{ marginBottom: index === fields.length - 1 ? 0 : "22px" }}>
                <label style={{
                  display: "block",
                  marginBottom: "8px",
                  color: "#2d3748",
                  fontSize: "14px",
                  fontWeight: "500"
                }}>
                  {field.label} <span style={{ color: "#e53e3e" }}>*</span>
                </label>
                {field.type === "textarea" ? (
                  <textarea
                    name={field.name}
                    value={formData[field.name]}
                    onChange={handleChange}
                    disabled={loading}
                    placeholder={field.placeholder}
                    rows="3"
                    style={{
                      width: "100%",
                      padding: "14px",
                      fontSize: "15px",
                      border: "2px solid #e2e8f0",
                      borderRadius: "10px",
                      resize: "vertical",
                      boxSizing: "border-box",
                      outline: "none",
                      fontFamily: "inherit",
                      transition: "all 0.3s"
                    }}
                    onFocus={(e) => e.target.style.borderColor = "#667eea"}
                    onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
                  />
                ) : (
                  <input
                    type={field.type}
                    name={field.name}
                    value={formData[field.name]}
                    onChange={handleChange}
                    disabled={loading}
                    placeholder={field.placeholder}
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
                    onFocus={(e) => e.target.style.borderColor = "#667eea"}
                    onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Info box */}
          <div style={{
            backgroundColor: "white",
            borderRadius: "20px",
            padding: "20px",
            marginBottom: "25px",
            boxShadow: "0 10px 40px rgba(0,0,0,0.1)",
            display: "flex",
            alignItems: "center",
            gap: "15px"
          }}>
            <div style={{
              width: "40px",
              height: "40px",
              backgroundColor: "#e0e7ff",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "20px",
              flexShrink: 0
            }}>
              🔐
            </div>
            <div style={{ fontSize: "14px", color: "#4a5568", lineHeight: "1.6" }}>
              Un <strong>login</strong> et un <strong>mot de passe</strong> seront générés automatiquement et envoyés par email au client.
            </div>
          </div>

          {/* Boutons */}
          <div style={{ display: "flex", gap: "15px" }}>
            <button
              type="submit"
              disabled={loading}
              style={{
                flex: 1,
                padding: "18px",
                fontSize: "17px",
                fontWeight: "600",
                background: loading ? "#cbd5e0" : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                color: "white",
                border: "none",
                borderRadius: "12px",
                cursor: loading ? "not-allowed" : "pointer",
                boxShadow: loading ? "none" : "0 6px 20px rgba(102, 126, 234, 0.4)",
                transition: "all 0.3s"
              }}
              onMouseOver={(e) => {
                if (!loading) {
                  e.target.style.transform = "translateY(-2px)";
                  e.target.style.boxShadow = "0 8px 25px rgba(102, 126, 234, 0.5)";
                }
              }}
              onMouseOut={(e) => {
                e.target.style.transform = "translateY(0)";
                e.target.style.boxShadow = "0 6px 20px rgba(102, 126, 234, 0.4)";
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
                  Création en cours...
                </span>
              ) : (
                "✓ Créer le client"
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate("/agent")}
              disabled={loading}
              style={{
                flex: 1,
                padding: "18px",
                fontSize: "17px",
                fontWeight: "600",
                backgroundColor: "#e2e8f0",
                color: "#4a5568",
                border: "none",
                borderRadius: "12px",
                cursor: loading ? "not-allowed" : "pointer",
                transition: "all 0.3s"
              }}
              onMouseOver={(e) => {
                if (!loading) e.target.style.backgroundColor = "#cbd5e0";
              }}
              onMouseOut={(e) => {
                e.target.style.backgroundColor = "#e2e8f0";
              }}
            >
              ✕ Annuler
            </button>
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

export default AjoutClient;