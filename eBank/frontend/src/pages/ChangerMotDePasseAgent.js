// src/pages/ChangerMotDePasseAgent.js
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChangerMotDePasseAgentAPI } from "../api/api";

function ChangerMotDePasseAgent() {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  const handleChange = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!oldPassword || !newPassword || !confirmPassword) {
      setError("Veuillez remplir tous les champs");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Les mots de passe ne correspondent pas");
      return;
    }

    if (newPassword.length < 6) {
      setError("Le nouveau mot de passe doit contenir au moins 6 caractères");
      return;
    }

    setLoading(true);

    try {
      await ChangerMotDePasseAgentAPI({ oldPassword, newPassword });
      setMessage("Mot de passe changé avec succès !");
      setTimeout(() => navigate("/agent"), 2000);
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors du changement de mot de passe");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "20px",
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    }}>
      <div style={{
        backgroundColor: "white",
        borderRadius: "20px",
        boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
        overflow: "hidden",
        maxWidth: "500px",
        width: "100%"
      }}>
        
        <div style={{
          background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
          padding: "40px 30px",
          textAlign: "center",
          color: "white"
        }}>
          <div style={{
            width: "70px",
            height: "70px",
            backgroundColor: "rgba(255,255,255,0.2)",
            borderRadius: "50%",
            margin: "0 auto 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "35px",
            border: "3px solid rgba(255,255,255,0.3)"
          }}>
            👔
          </div>
          <h2 style={{ margin: "0 0 10px 0", fontSize: "24px", fontWeight: "600" }}>
            Changer mon mot de passe
          </h2>
          <p style={{ margin: 0, fontSize: "14px", opacity: 0.9 }}>Agent de Guichet</p>
        </div>

        <div style={{ padding: "40px 30px" }}>
          {error && (
            <div style={{
              backgroundColor: "#fee",
              border: "1px solid #fcc",
              color: "#c33",
              padding: "12px 16px",
              borderRadius: "10px",
              marginBottom: "20px",
              fontSize: "14px",
              display: "flex",
              alignItems: "center",
              gap: "10px"
            }}>
              <span>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          {message && (
            <div style={{
              backgroundColor: "#d4edda",
              border: "1px solid #c3e6cb",
              color: "#155724",
              padding: "12px 16px",
              borderRadius: "10px",
              marginBottom: "20px",
              fontSize: "14px",
              display: "flex",
              alignItems: "center",
              gap: "10px"
            }}>
              <span>✅</span>
              <span>{message}</span>
            </div>
          )}

          <form onSubmit={handleChange}>
            <div style={{ marginBottom: "20px" }}>
              <label style={{ display: "block", marginBottom: "8px", color: "#2d3748", fontSize: "14px", fontWeight: "500" }}>
                Ancien mot de passe
              </label>
              <div style={{ position: "relative" }}>
                <input
                  type={showOldPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={oldPassword}
                  onChange={e => setOldPassword(e.target.value)}
                  disabled={loading}
                  style={{
                    width: "100%",
                    padding: "14px 45px 14px 14px",
                    fontSize: "15px",
                    border: "2px solid #e2e8f0",
                    borderRadius: "10px",
                    boxSizing: "border-box",
                    outline: "none",
                    transition: "all 0.3s"
                  }}
                  onFocus={(e) => e.target.style.borderColor = "#f59e0b"}
                  onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
                />
                <button
                  type="button"
                  onClick={() => setShowOldPassword(!showOldPassword)}
                  style={{
                    position: "absolute",
                    right: "15px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "18px"
                  }}
                >
                  {showOldPassword ? "👁️" : "👁️‍🗨️"}
                </button>
              </div>
            </div>

            <div style={{ marginBottom: "20px" }}>
              <label style={{ display: "block", marginBottom: "8px", color: "#2d3748", fontSize: "14px", fontWeight: "500" }}>
                Nouveau mot de passe
              </label>
              <div style={{ position: "relative" }}>
                <input
                  type={showNewPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  disabled={loading}
                  style={{
                    width: "100%",
                    padding: "14px 45px 14px 14px",
                    fontSize: "15px",
                    border: "2px solid #e2e8f0",
                    borderRadius: "10px",
                    boxSizing: "border-box",
                    outline: "none",
                    transition: "all 0.3s"
                  }}
                  onFocus={(e) => e.target.style.borderColor = "#f59e0b"}
                  onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  style={{
                    position: "absolute",
                    right: "15px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "18px"
                  }}
                >
                  {showNewPassword ? "👁️" : "👁️‍🗨️"}
                </button>
              </div>
              <small style={{ color: "#718096", fontSize: "12px", marginTop: "5px", display: "block" }}>
                Minimum 6 caractères
              </small>
            </div>

            <div style={{ marginBottom: "25px" }}>
              <label style={{ display: "block", marginBottom: "8px", color: "#2d3748", fontSize: "14px", fontWeight: "500" }}>
                Confirmer le nouveau mot de passe
              </label>
              <div style={{ position: "relative" }}>
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  disabled={loading}
                  style={{
                    width: "100%",
                    padding: "14px 45px 14px 14px",
                    fontSize: "15px",
                    border: "2px solid #e2e8f0",
                    borderRadius: "10px",
                    boxSizing: "border-box",
                    outline: "none",
                    transition: "all 0.3s"
                  }}
                  onFocus={(e) => e.target.style.borderColor = "#f59e0b"}
                  onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={{
                    position: "absolute",
                    right: "15px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "18px"
                  }}
                >
                  {showConfirmPassword ? "👁️" : "👁️‍🗨️"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                padding: "16px",
                fontSize: "16px",
                fontWeight: "600",
                background: loading ? "#cbd5e0" : "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
                color: "white",
                border: "none",
                borderRadius: "10px",
                cursor: loading ? "not-allowed" : "pointer",
                marginBottom: "12px",
                boxShadow: loading ? "none" : "0 4px 15px rgba(245, 158, 11, 0.4)",
                transition: "all 0.3s"
              }}
            >
              {loading ? "Traitement..." : "Changer le mot de passe"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/agent")}
              disabled={loading}
              style={{
                width: "100%",
                padding: "16px",
                fontSize: "16px",
                fontWeight: "600",
                backgroundColor: "#e2e8f0",
                color: "#4a5568",
                border: "none",
                borderRadius: "10px",
                cursor: loading ? "not-allowed" : "pointer",
                transition: "all 0.3s"
              }}
            >
              Retour
            </button>
          </form>

          <div style={{
            marginTop: "25px",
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
            <span style={{ fontSize: "16px" }}>🔐</span>
            <span>Compte agent - Accès sécurisé</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ChangerMotDePasseAgent;