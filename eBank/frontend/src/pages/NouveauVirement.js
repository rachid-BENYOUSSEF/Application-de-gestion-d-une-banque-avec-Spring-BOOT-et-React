// src/pages/NouveauVirement.js
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getClientDashboard, effectuerVirement } from "../api/api";

function NouveauVirement() {
  const navigate = useNavigate();
  const [comptes, setComptes] = useState([]);
  const [formData, setFormData] = useState({
    ribSource: "",
    ribDestination: "",
    montant: "",
    motif: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [soldeDisponible, setSoldeDisponible] = useState(null);

  useEffect(() => {
    loadComptes();
  }, []);

  const loadComptes = async () => {
    try {
      const dashboard = await getClientDashboard();
      setComptes(dashboard.tousLesComptes || []);
      
      if (dashboard.tousLesComptes && dashboard.tousLesComptes.length > 0) {
        const premierCompte = dashboard.tousLesComptes[0];
        setFormData(prev => ({ ...prev, ribSource: premierCompte.rib }));
        setSoldeDisponible(premierCompte.solde);
      }
    } catch (err) {
      setError("Erreur lors du chargement des comptes");
    }
  };

  const handleCompteSourceChange = (e) => {
    const rib = e.target.value;
    const compte = comptes.find(c => c.rib === rib);
    setFormData(prev => ({ ...prev, ribSource: rib }));
    setSoldeDisponible(compte ? compte.solde : null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === "ribDestination") {
      const onlyNumbers = value.replace(/\D/g, "");
      setFormData(prev => ({ ...prev, [name]: onlyNumbers }));
    } else if (name === "montant") {
      const onlyNumbersAndDot = value.replace(/[^\d.]/g, "");
      setFormData(prev => ({ ...prev, [name]: onlyNumbersAndDot }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const formatRib = (rib) => {
    if (!rib) return "";
    return rib.match(/.{1,4}/g)?.join(" ") || rib;
  };

  const formatMontant = (montant) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'MAD'
    }).format(montant);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!formData.ribSource) {
      setError("Veuillez sélectionner un compte source");
      return;
    }

    if (!formData.ribDestination || formData.ribDestination.length !== 24) {
      setError("Le RIB destinataire doit contenir 24 chiffres");
      return;
    }

    if (!formData.montant || parseFloat(formData.montant) <= 0) {
      setError("Le montant doit être supérieur à zéro");
      return;
    }

    if (formData.ribSource === formData.ribDestination) {
      setError("Le RIB destinataire doit être différent du RIB source");
      return;
    }

    setLoading(true);

    try {
      await effectuerVirement({
        ribSource: formData.ribSource,
        ribDestination: formData.ribDestination,
        montant: parseFloat(formData.montant),
        motif: formData.motif.trim()
      });

      setSuccess("Virement effectué avec succès !");
      setTimeout(() => navigate("/dashboard"), 2000);
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors du virement");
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
            💸
          </div>
          <h1 style={{
            margin: "0 0 10px 0",
            fontSize: "32px",
            color: "#1a202c",
            fontWeight: "700"
          }}>
            Nouveau Virement
          </h1>
          <p style={{ margin: 0, color: "#718096", fontSize: "16px" }}>
            Transférez de l'argent en toute sécurité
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

        {/* Formulaire */}
        <form onSubmit={handleSubmit}>
          
          {/* Compte source */}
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
              <span style={{ fontSize: "24px" }}>📤</span>
              Compte source
            </h3>

            {comptes.length === 1 ? (
              <input
                type="text"
                value={formatRib(formData.ribSource)}
                disabled
                style={{
                  width: "100%",
                  padding: "14px",
                  fontSize: "16px",
                  border: "2px solid #e2e8f0",
                  borderRadius: "10px",
                  backgroundColor: "#f7fafc",
                  fontFamily: "monospace",
                  boxSizing: "border-box",
                  letterSpacing: "1px"
                }}
              />
            ) : (
              <select
                value={formData.ribSource}
                onChange={handleCompteSourceChange}
                disabled={loading}
                style={{
                  width: "100%",
                  padding: "14px",
                  fontSize: "16px",
                  border: "2px solid #e2e8f0",
                  borderRadius: "10px",
                  fontFamily: "monospace",
                  boxSizing: "border-box",
                  cursor: "pointer",
                  outline: "none",
                  transition: "all 0.3s"
                }}
                onFocus={(e) => e.target.style.borderColor = "#10b981"}
                onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
              >
                {comptes.map(compte => (
                  <option key={compte.id} value={compte.rib}>
                    {formatRib(compte.rib)} - {formatMontant(compte.solde)}
                  </option>
                ))}
              </select>
            )}
            
            {soldeDisponible !== null && (
              <div style={{
                marginTop: "15px",
                padding: "12px",
                backgroundColor: "#f0fdf4",
                borderRadius: "10px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}>
                <span style={{ color: "#166534", fontSize: "14px", fontWeight: "500" }}>
                  Solde disponible
                </span>
                <span style={{
                  color: "#166534",
                  fontSize: "18px",
                  fontWeight: "700",
                  fontFamily: "monospace"
                }}>
                  {formatMontant(soldeDisponible)}
                </span>
              </div>
            )}
          </div>

          {/* RIB destinataire */}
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
              <span style={{ fontSize: "24px" }}>📥</span>
              Bénéficiaire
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
              name="ribDestination"
              value={formatRib(formData.ribDestination)}
              onChange={handleChange}
              placeholder="0000 0000 0000 0000 0000 0000"
              disabled={loading}
              required
              style={{
                width: "100%",
                padding: "14px",
                fontSize: "16px",
                border: "2px solid #e2e8f0",
                borderRadius: "10px",
                fontFamily: "monospace",
                letterSpacing: "2px",
                boxSizing: "border-box",
                outline: "none",
                transition: "all 0.3s"
              }}
              onFocus={(e) => e.target.style.borderColor = "#10b981"}
              onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
            />
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: "8px"
            }}>
              <small style={{ color: "#718096", fontSize: "13px" }}>
                {formData.ribDestination.length}/24 chiffres
              </small>
              {formData.ribDestination.length === 24 && (
                <small style={{ color: "#10b981", fontSize: "13px", fontWeight: "600" }}>
                  ✓ Complet
                </small>
              )}
            </div>
          </div>

          {/* Montant et Motif */}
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
              <span style={{ fontSize: "24px" }}>💰</span>
              Détails du virement
            </h3>

            <div style={{ marginBottom: "20px" }}>
              <label style={{
                display: "block",
                marginBottom: "8px",
                color: "#4a5568",
                fontSize: "14px",
                fontWeight: "500"
              }}>
                Montant (MAD) *
              </label>
              <input
                type="text"
                name="montant"
                value={formData.montant}
                onChange={handleChange}
                placeholder="0.00"
                disabled={loading}
                required
                style={{
                  width: "100%",
                  padding: "14px",
                  fontSize: "20px",
                  border: "2px solid #e2e8f0",
                  borderRadius: "10px",
                  fontFamily: "monospace",
                  boxSizing: "border-box",
                  outline: "none",
                  transition: "all 0.3s",
                  fontWeight: "600"
                }}
                onFocus={(e) => e.target.style.borderColor = "#10b981"}
                onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
              />
            </div>

            <div>
              <label style={{
                display: "block",
                marginBottom: "8px",
                color: "#4a5568",
                fontSize: "14px",
                fontWeight: "500"
              }}>
                Motif (optionnel)
              </label>
              <textarea
                name="motif"
                value={formData.motif}
                onChange={handleChange}
                placeholder="Ex: Remboursement, Cadeau, Facture..."
                disabled={loading}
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
                onFocus={(e) => e.target.style.borderColor = "#10b981"}
                onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
              />
            </div>
          </div>

          {/* Boutons */}
          <div style={{
            display: "flex",
            gap: "15px",
            marginBottom: "25px"
          }}>
            <button
              type="submit"
              disabled={loading || formData.ribDestination.length !== 24 || !formData.montant}
              style={{
                flex: 1,
                padding: "18px",
                fontSize: "17px",
                fontWeight: "600",
                background: loading || formData.ribDestination.length !== 24 || !formData.montant
                  ? "#cbd5e0"
                  : "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                color: "white",
                border: "none",
                borderRadius: "12px",
                cursor: loading || formData.ribDestination.length !== 24 || !formData.montant ? "not-allowed" : "pointer",
                boxShadow: loading ? "none" : "0 6px 20px rgba(16, 185, 129, 0.4)",
                transition: "all 0.3s"
              }}
              onMouseOver={(e) => {
                if (!loading && formData.ribDestination.length === 24 && formData.montant) {
                  e.target.style.transform = "translateY(-2px)";
                  e.target.style.boxShadow = "0 8px 25px rgba(16, 185, 129, 0.5)";
                }
              }}
              onMouseOut={(e) => {
                e.target.style.transform = "translateY(0)";
                e.target.style.boxShadow = "0 6px 20px rgba(16, 185, 129, 0.4)";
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
                  Traitement...
                </span>
              ) : (
                "✓ Valider le virement"
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate("/dashboard")}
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
                if (!loading) {
                  e.target.style.backgroundColor = "#cbd5e0";
                }
              }}
              onMouseOut={(e) => {
                e.target.style.backgroundColor = "#e2e8f0";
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
              <span style={{ fontSize: "20px" }}>ℹ️</span>
              Informations importantes
            </h4>
          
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

export default NouveauVirement;