// src/pages/DashboardClient.js
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getClientDashboard, getClientDashboardByRib, logout } from "../api/api";

function DashboardClient() {
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState(null);
  const [selectedRib, setSelectedRib] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const [clientName, setClientName] = useState("");

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    setError("");
    
    try {
      // 1. Charger le dashboard
      const dashboardData = await getClientDashboard();
      setDashboard(dashboardData);
      setSelectedRib(dashboardData.compteActuel.rib);
      
      // 2. Déterminer le nom à afficher
      const userLogin = localStorage.getItem("login");
      const userData = JSON.parse(localStorage.getItem('user') || '{}');
      
      let displayName = "";
      
      // DEBUG: Pour vérifier la structure des données
      console.log("Dashboard structure:", dashboardData);
      console.log("clientPrenom:", dashboardData.clientPrenom);
      console.log("clientNom:", dashboardData.clientNom);
      
      // Priorité 1: Utiliser clientPrenom et clientNom du dashboard (nouvelle structure)
      if (dashboardData.clientPrenom && dashboardData.clientNom) {
        displayName = `${dashboardData.clientPrenom} ${dashboardData.clientNom}`.trim();
      }
      // Priorité 2: Utiliser seulement clientPrenom s'il existe
      else if (dashboardData.clientPrenom) {
        displayName = dashboardData.clientPrenom;
      }
      // Priorité 3: Utiliser seulement clientNom s'il existe
      else if (dashboardData.clientNom) {
        displayName = dashboardData.clientNom;
      }
      // Priorité 4: Vérifier clientInfo (ancienne structure)
      else if (dashboardData.clientInfo) {
        displayName = `${dashboardData.clientInfo.prenom || ''} ${dashboardData.clientInfo.nom || ''}`.trim();
      }
      // Priorité 5: Utiliser les infos du localStorage
      else if (userData.prenom && userData.nom) {
        displayName = `${userData.prenom} ${userData.nom}`.trim();
      }
      // Priorité 6: Utiliser le login comme fallback
      else if (userLogin) {
        displayName = userLogin;
      }
      
      setClientName(displayName || "Client");
      
    } catch (err) {
      console.error("Erreur:", err);
      setError(err.response?.data?.message || "Erreur lors du chargement");
      
      // Fallback au localStorage en cas d'erreur
      const userData = JSON.parse(localStorage.getItem('user') || '{}');
      const login = localStorage.getItem("login");
      
      if (userData.prenom && userData.nom) {
        setClientName(`${userData.prenom} ${userData.nom}`);
      } else if (login) {
        setClientName(login);
      } else {
        setClientName("Client");
      }
    } finally {
      setLoading(false);
    }
  };

  const loadDashboardByRib = async (rib, page = 0) => {
    setLoading(true);
    setError("");
    try {
      const data = await getClientDashboardByRib(rib, page, 10);
      setDashboard(data);
      setSelectedRib(rib);
      setCurrentPage(page);
      
      // Mettre à jour le nom client si disponible dans la nouvelle réponse
      if (data.clientPrenom && data.clientNom && !clientName.includes(data.clientPrenom)) {
        setClientName(`${data.clientPrenom} ${data.clientNom}`.trim());
      }
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors du chargement");
    } finally {
      setLoading(false);
    }
  };

  const handleCompteChange = (e) => {
    const rib = e.target.value;
    setCurrentPage(0);
    loadDashboardByRib(rib, 0);
  };

  const handlePageChange = (newPage) => {
    loadDashboardByRib(selectedRib, newPage);
  };

  const formatMontant = (montant) => {
    // Gérer BigDecimal (convertir en nombre si nécessaire)
    const montantNum = typeof montant === 'object' && montant !== null ? 
                      Number(montant) : Number(montant || 0);
    
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'MAD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(montantNum);
  };

  const formatRib = (rib) => {
    if (!rib) return "";
    return rib.toString().match(/.{1,4}/g)?.join(' ') || rib.toString();
  };

  if (loading && !dashboard) {
    return (
      <div style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
      }}>
        <div style={{
          backgroundColor: "white",
          padding: "40px",
          borderRadius: "20px",
          boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
          textAlign: "center"
        }}>
          <div style={{
            width: "50px",
            height: "50px",
            border: "4px solid #667eea",
            borderTopColor: "transparent",
            borderRadius: "50%",
            margin: "0 auto 20px",
            animation: "spin 0.8s linear infinite"
          }}></div>
          <p style={{ margin: 0, color: "#4a5568", fontSize: "16px" }}>Chargement...</p>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); }}`}</style>
      </div>
    );
  }

  if (error && !dashboard) {
    return (
      <div style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px"
      }}>
        <div style={{
          backgroundColor: "white",
          padding: "40px",
          borderRadius: "20px",
          boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
          textAlign: "center",
          maxWidth: "400px"
        }}>
          <div style={{ fontSize: "60px", marginBottom: "20px" }}>⚠️</div>
          <h3 style={{ margin: "0 0 10px 0", color: "#e53e3e" }}>Erreur</h3>
          <p style={{ color: "#718096", marginBottom: "20px" }}>{error}</p>
          <button
            onClick={() => {
              setError("");
              loadInitialData();
            }}
            style={{
              padding: "12px 30px",
              backgroundColor: "#667eea",
              color: "white",
              border: "none",
              borderRadius: "10px",
              cursor: "pointer",
              fontWeight: "600",
              fontSize: "15px"
            }}
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      padding: "30px 20px",
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        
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
          padding: "30px",
          marginBottom: "30px",
          boxShadow: "0 10px 40px rgba(0,0,0,0.1)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "20px"
        }}>
          <div>
            <h1 style={{
              margin: "0 0 5px 0",
              fontSize: "28px",
              color: "#1a202c",
              fontWeight: "700"
            }}>
              Bienvenue {clientName}
            </h1>
            <p style={{ margin: 0, color: "#718096", fontSize: "14px" }}>
              {dashboard ? `Vous avez ${dashboard.tousLesComptes?.length || 0} compte(s)` : "Gérez vos comptes"}
            </p>
          </div>
          
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <button
              onClick={() => navigate("/virement")}
              style={{
                padding: "12px 24px",
                background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                color: "white",
                border: "none",
                borderRadius: "10px",
                cursor: "pointer",
                fontWeight: "600",
                fontSize: "14px",
                boxShadow: "0 4px 15px rgba(16, 185, 129, 0.3)",
                transition: "all 0.3s"
              }}
              onMouseOver={(e) => e.target.style.transform = "translateY(-2px)"}
              onMouseOut={(e) => e.target.style.transform = "translateY(0)"}
            >
              💸 Virement
            </button>
            
            <button
              onClick={() => navigate("/changer-mdp")}
              style={{
                padding: "12px 24px",
                background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
                color: "white",
                border: "none",
                borderRadius: "10px",
                cursor: "pointer",
                fontWeight: "600",
                fontSize: "14px",
                boxShadow: "0 4px 15px rgba(245, 158, 11, 0.3)",
                transition: "all 0.3s"
              }}
              onMouseOver={(e) => e.target.style.transform = "translateY(-2px)"}
              onMouseOut={(e) => e.target.style.transform = "translateY(0)"}
            >
              🔒 Mot de passe
            </button>
            
            <button
              onClick={logout}
              style={{
                padding: "12px 24px",
                background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
                color: "white",
                border: "none",
                borderRadius: "10px",
                cursor: "pointer",
                fontWeight: "600",
                fontSize: "14px",
                boxShadow: "0 4px 15px rgba(239, 68, 68, 0.3)",
                transition: "all 0.3s"
              }}
              onMouseOver={(e) => e.target.style.transform = "translateY(-2px)"}
              onMouseOut={(e) => e.target.style.transform = "translateY(0)"}
            >
              🚪 Déconnexion
            </button>
          </div>
        </div>

        {dashboard && (
          <>
            {/* Sélection du compte */}
            <div style={{
              backgroundColor: "white",
              borderRadius: "20px",
              padding: "25px",
              marginBottom: "30px",
              boxShadow: "0 10px 40px rgba(0,0,0,0.1)"
            }}>
              <label style={{
                display: "block",
                fontWeight: "600",
                marginBottom: "12px",
                color: "#2d3748",
                fontSize: "15px"
              }}>
                📊 Sélectionner un compte
              </label>
              <select
                value={selectedRib}
                onChange={handleCompteChange}
                disabled={loading}
                style={{
                  width: "100%",
                  padding: "14px",
                  fontSize: "15px",
                  border: "2px solid #e2e8f0",
                  borderRadius: "10px",
                  fontFamily: "monospace",
                  backgroundColor: "white",
                  cursor: "pointer",
                  outline: "none",
                  transition: "all 0.3s"
                }}
                onFocus={(e) => e.target.style.borderColor = "#667eea"}
                onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
              >
                {dashboard.tousLesComptes.map((compte) => (
                  <option key={compte.id} value={compte.rib}>
                    {formatRib(compte.rib)} - {formatMontant(compte.solde)}
                  </option>
                ))}
              </select>
            </div>

            {/* Carte du compte */}
            <div style={{
              background: "linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)",
              borderRadius: "20px",
              padding: "40px",
              marginBottom: "30px",
              color: "white",
              boxShadow: "0 20px 60px rgba(30, 60, 114, 0.4)",
              position: "relative",
              overflow: "hidden"
            }}>
              <div style={{
                position: "absolute",
                top: "-50px",
                right: "-50px",
                width: "200px",
                height: "200px",
                background: "rgba(255,255,255,0.05)",
                borderRadius: "50%"
              }}></div>
              
              <div style={{ position: "relative", zIndex: 1 }}>
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: "30px"
                }}>
                  <div>
                    <p style={{
                      margin: "0 0 5px 0",
                      opacity: 0.8,
                      fontSize: "13px",
                      textTransform: "uppercase",
                      letterSpacing: "1px"
                    }}>
                      Compte Bancaire
                    </p>
                    <h2 style={{
                      margin: 0,
                      fontSize: "18px",
                      fontWeight: "400",
                      fontFamily: "monospace",
                      letterSpacing: "2px"
                    }}>
                      {formatRib(dashboard.compteActuel.rib)}
                    </h2>
                  </div>
                  <div style={{
                    padding: "8px 16px",
                    backgroundColor: dashboard.compteActuel.statut === "OUVERT" 
                      ? "rgba(16, 185, 129, 0.2)" 
                      : "rgba(239, 68, 68, 0.2)",
                    borderRadius: "20px",
                    fontSize: "12px",
                    fontWeight: "600"
                  }}>
                    {dashboard.compteActuel.statut || "OUVERT"}
                  </div>
                </div>
                
                <div>
                  <p style={{
                    margin: "0 0 8px 0",
                    opacity: 0.8,
                    fontSize: "14px"
                  }}>
                    Solde disponible
                  </p>
                  <h1 style={{
                    margin: 0,
                    fontSize: "48px",
                    fontWeight: "700",
                    letterSpacing: "-1px"
                  }}>
                    {formatMontant(dashboard.compteActuel.solde)}
                  </h1>
                </div>
              </div>
            </div>

            {/* Liste des opérations */}
            <div style={{
              backgroundColor: "white",
              borderRadius: "20px",
              padding: "30px",
              boxShadow: "0 10px 40px rgba(0,0,0,0.1)"
            }}>
              <h3 style={{
                margin: "0 0 25px 0",
                fontSize: "20px",
                color: "#1a202c",
                fontWeight: "600"
              }}>
                📜 Dernières Opérations
              </h3>

              {!dashboard.dernieresOperations || dashboard.dernieresOperations.length === 0 ? (
                <div style={{
                  textAlign: "center",
                  padding: "60px 20px",
                  color: "#a0aec0"
                }}>
                  <div style={{ fontSize: "60px", marginBottom: "15px" }}>📭</div>
                  <p style={{ margin: 0, fontSize: "16px" }}>Aucune opération enregistrée</p>
                </div>
              ) : (
                <>
                  <div style={{ overflowX: "auto" }}>
                    <table style={{
                      width: "100%",
                      borderCollapse: "separate",
                      borderSpacing: "0 10px"
                    }}>
                      <thead>
                        <tr>
                          <th style={{
                            padding: "12px",
                            textAlign: "left",
                            color: "#718096",
                            fontSize: "13px",
                            fontWeight: "600",
                            textTransform: "uppercase",
                            letterSpacing: "0.5px"
                          }}>Date</th>
                          <th style={{
                            padding: "12px",
                            textAlign: "left",
                            color: "#718096",
                            fontSize: "13px",
                            fontWeight: "600",
                            textTransform: "uppercase",
                            letterSpacing: "0.5px"
                          }}>Intitulé</th>
                          <th style={{
                            padding: "12px",
                            textAlign: "center",
                            color: "#718096",
                            fontSize: "13px",
                            fontWeight: "600",
                            textTransform: "uppercase",
                            letterSpacing: "0.5px"
                          }}>Type</th>
                          <th style={{
                            padding: "12px",
                            textAlign: "right",
                            color: "#718096",
                            fontSize: "13px",
                            fontWeight: "600",
                            textTransform: "uppercase",
                            letterSpacing: "0.5px"
                          }}>Montant</th>
                          <th style={{
                            padding: "12px",
                            textAlign: "right",
                            color: "#718096",
                            fontSize: "13px",
                            fontWeight: "600",
                            textTransform: "uppercase",
                            letterSpacing: "0.5px"
                          }}>Solde</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dashboard.dernieresOperations.map((op) => (
                          <tr
                            key={op.id}
                            style={{
                              backgroundColor: op.type === "CREDIT" ? "#f0fdf4" : "#fef2f2",
                              transition: "all 0.3s"
                            }}
                            onMouseOver={(e) => e.currentTarget.style.transform = "scale(1.01)"}
                            onMouseOut={(e) => e.currentTarget.style.transform = "scale(1)"}
                          >
                            <td style={{
                              padding: "16px 12px",
                              color: "#4a5568",
                              fontSize: "14px",
                              borderTopLeftRadius: "10px",
                              borderBottomLeftRadius: "10px"
                            }}>
                              {op.dateOperation}
                            </td>
                            <td style={{
                              padding: "16px 12px",
                              color: "#2d3748",
                              fontSize: "14px",
                              fontWeight: "500"
                            }}>
                              {op.intitule}
                            </td>
                            <td style={{
                              padding: "16px 12px",
                              textAlign: "center"
                            }}>
                              <span style={{
                                display: "inline-block",
                                padding: "6px 12px",
                                borderRadius: "20px",
                                fontSize: "12px",
                                fontWeight: "600",
                                backgroundColor: op.type === "CREDIT" ? "#d1fae5" : "#fee2e2",
                                color: op.type === "CREDIT" ? "#065f46" : "#991b1b"
                              }}>
                                {op.type === "CREDIT" ? "➕ CRÉDIT" : "➖ DÉBIT"}
                              </span>
                            </td>
                            <td style={{
                              padding: "16px 12px",
                              textAlign: "right",
                              fontSize: "15px",
                              fontWeight: "600",
                              color: op.type === "CREDIT" ? "#059669" : "#dc2626",
                              fontFamily: "monospace"
                            }}>
                              {formatMontant(op.montant)}
                            </td>
                            <td style={{
                              padding: "16px 12px",
                              textAlign: "right",
                              fontSize: "14px",
                              fontWeight: "500",
                              color: "#4a5568",
                              fontFamily: "monospace",
                              borderTopRightRadius: "10px",
                              borderBottomRightRadius: "10px"
                            }}>
                              {formatMontant(op.soldeApres)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination */}
                  {dashboard.pagination && dashboard.pagination.totalPages > 1 && (
                    <div style={{
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      gap: "15px",
                      marginTop: "30px",
                      paddingTop: "25px",
                      borderTop: "1px solid #e2e8f0"
                    }}>
                      <button
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 0 || loading}
                        style={{
                          padding: "10px 20px",
                          backgroundColor: currentPage === 0 ? "#e2e8f0" : "#667eea",
                          color: currentPage === 0 ? "#a0aec0" : "white",
                          border: "none",
                          borderRadius: "10px",
                          cursor: currentPage === 0 ? "not-allowed" : "pointer",
                          fontWeight: "600",
                          fontSize: "14px",
                          transition: "all 0.3s"
                        }}
                      >
                        ← Précédent
                      </button>

                      <span style={{
                        color: "#4a5568",
                        fontSize: "14px",
                        fontWeight: "500"
                      }}>
                        Page {currentPage + 1} / {dashboard.pagination.totalPages}
                        <span style={{ color: "#a0aec0", marginLeft: "8px" }}>
                          ({dashboard.pagination.totalElements} opérations)
                        </span>
                      </span>

                      <button
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage >= dashboard.pagination.totalPages - 1 || loading}
                        style={{
                          padding: "10px 20px",
                          backgroundColor: currentPage >= dashboard.pagination.totalPages - 1 ? "#e2e8f0" : "#667eea",
                          color: currentPage >= dashboard.pagination.totalPages - 1 ? "#a0aec0" : "white",
                          border: "none",
                          borderRadius: "10px",
                          cursor: currentPage >= dashboard.pagination.totalPages - 1 ? "not-allowed" : "pointer",
                          fontWeight: "600",
                          fontSize: "14px",
                          transition: "all 0.3s"
                        }}
                      >
                        Suivant →
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default DashboardClient;