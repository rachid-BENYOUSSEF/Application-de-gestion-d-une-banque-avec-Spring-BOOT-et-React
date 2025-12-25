// src/pages/Login.js
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Login() {
  const [loginValue, setLoginValue] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!loginValue || !password) {
      setError("Veuillez remplir tous les champs");
      setLoading(false);
      return;
    }

    try {
      // 1. Authentification
      const res = await fetch("http://localhost:8080/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ login: loginValue, password }),
      });

      if (!res.ok) {
        if (res.status === 401) {
          setError("Identifiants incorrects");
        } else if (res.status === 403) {
          setError("Accès refusé");
        } else {
          setError("Erreur serveur. Veuillez réessayer.");
        }
        setLoading(false);
        return;
      }

      const data = await res.json();
      
      if (!data.token || !data.role) {
        setError("Erreur serveur : données invalides");
        setLoading(false);
        return;
      }

      // 2. Stocker les informations de base
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.role);
      localStorage.setItem("login", loginValue); // Stocker le login pour référence
      
      // 3. Stocker les informations utilisateur disponibles
      localStorage.setItem("user", JSON.stringify({
        prenom: data.prenom || "",
        nom: data.nom || "",
        email: data.email || "",
        login: loginValue
      }));

      // 4. Redirection basée sur le rôle
      if (data.role === "CLIENT") {
        navigate("/dashboard");
      } else if (data.role === "AGENT_GUICHET") {
        navigate("/agent");
      } else {
        setError("Rôle non reconnu");
        setLoading(false);
      }

    } catch (err) {
      console.error("Erreur de connexion:", err);
      setError("Serveur inaccessible. Vérifiez votre connexion.");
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
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    }}>
      
      {/* Carte de connexion */}
      <div style={{
        backgroundColor: "white",
        borderRadius: "20px",
        boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
        overflow: "hidden",
        maxWidth: "450px",
        width: "100%"
      }}>
        
        
        {/* En-tête avec logo et titre */}
        <div style={{
          background: "linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)",
          padding: "40px 30px",
          textAlign: "center",
          color: "white"
        }}>
          <div style={{
            width: "80px",
            height: "80px",
            backgroundColor: "rgba(255,255,255,0.2)",
            borderRadius: "50%",
            margin: "0 auto 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "40px",
            fontWeight: "bold",
            border: "3px solid rgba(255,255,255,0.3)"
          }}>
            🏦
          </div>
          <h1 style={{
            margin: "0 0 10px 0",
            fontSize: "28px",
            fontWeight: "600",
            letterSpacing: "-0.5px"
          }}>
            Fatimaezzahrae & Sondos Bank
          </h1>
         
        </div>

        {/* Formulaire */}
        <div style={{ padding: "40px 30px" }}>
          
          <h2 style={{
            margin: "0 0 10px 0",
            fontSize: "24px",
            color: "#1a202c",
            fontWeight: "600"
          }}>
            Bienvenue
          </h2>
          <p style={{
            margin: "0 0 30px 0",
            color: "#718096",
            fontSize: "14px"
          }}>
            Connectez-vous à votre espace personnel
          </p>

          {error && (
            <div style={{
              backgroundColor: "#fee",
              border: "1px solid #fcc",
              color: "#c33",
              padding: "12px 16px",
              borderRadius: "8px",
              marginBottom: "20px",
              fontSize: "14px",
              display: "flex",
              alignItems: "center",
              gap: "10px"
            }}>
              <span style={{ fontSize: "18px" }}>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin}>
            
            {/* Champ Login */}
            <div style={{ marginBottom: "20px" }}>
              <label style={{
                display: "block",
                marginBottom: "8px",
                color: "#2d3748",
                fontSize: "14px",
                fontWeight: "500"
              }}>
                Identifiant
              </label>
              <div style={{ position: "relative" }}>
                <span style={{
                  position: "absolute",
                  left: "15px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#a0aec0",
                  fontSize: "18px"
                }}>
                  👤
                </span>
                <input
                  type="text"
                  placeholder="Votre identifiant"
                  value={loginValue}
                  onChange={e => setLoginValue(e.target.value)}
                  disabled={loading}
                  style={{
                    width: "100%",
                    padding: "14px 14px 14px 45px",
                    fontSize: "15px",
                    border: "2px solid #e2e8f0",
                    borderRadius: "10px",
                    boxSizing: "border-box",
                    transition: "all 0.3s",
                    outline: "none",
                    backgroundColor: loading ? "#f7fafc" : "white"
                  }}
                  onFocus={(e) => e.target.style.borderColor = "#667eea"}
                  onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
                />
              </div>
            </div>

            {/* Champ Mot de passe */}
            <div style={{ marginBottom: "25px" }}>
              <label style={{
                display: "block",
                marginBottom: "8px",
                color: "#2d3748",
                fontSize: "14px",
                fontWeight: "500"
              }}>
                Mot de passe
              </label>
              <div style={{ position: "relative" }}>
                <span style={{
                  position: "absolute",
                  left: "15px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#a0aec0",
                  fontSize: "18px"
                }}>
                  🔒
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  disabled={loading}
                  style={{
                    width: "100%",
                    padding: "14px 45px 14px 45px",
                    fontSize: "15px",
                    border: "2px solid #e2e8f0",
                    borderRadius: "10px",
                    boxSizing: "border-box",
                    transition: "all 0.3s",
                    outline: "none",
                    backgroundColor: loading ? "#f7fafc" : "white"
                  }}
                  onFocus={(e) => e.target.style.borderColor = "#667eea"}
                  onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute",
                    right: "15px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "18px",
                    padding: "5px"
                  }}
                >
                  {showPassword ? "👁️" : "👁️‍🗨️"}
                </button>
              </div>
            </div>

            {/* Bouton de connexion */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                padding: "16px",
                fontSize: "16px",
                fontWeight: "600",
                background: loading ? "#cbd5e0" : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                color: "white",
                border: "none",
                borderRadius: "10px",
                cursor: loading ? "not-allowed" : "pointer",
                transition: "all 0.3s",
                boxShadow: loading ? "none" : "0 4px 15px rgba(102, 126, 234, 0.4)"
              }}
              onMouseOver={(e) => {
                if (!loading) {
                  e.target.style.transform = "translateY(-2px)";
                  e.target.style.boxShadow = "0 6px 20px rgba(102, 126, 234, 0.6)";
                }
              }}
              onMouseOut={(e) => {
                e.target.style.transform = "translateY(0)";
                e.target.style.boxShadow = "0 4px 15px rgba(102, 126, 234, 0.4)";
              }}
            >
              {loading ? (
                <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
                  <span style={{
                    width: "16px",
                    height: "16px",
                    border: "2px solid white",
                    borderTopColor: "transparent",
                    borderRadius: "50%",
                    animation: "spin 0.8s linear infinite"
                  }}></span>
                  Connexion en cours...
                </span>
              ) : (
                "Se connecter"
              )}
            </button>
          </form>

          {/* Informations de sécurité */}
          <div style={{
           
          }}>
        
          </div>
        </div>

        {/* Pied de page */}
        
      </div>

      {/* Animation CSS pour le spinner */}
     
    </div>
  );
}

export default Login;