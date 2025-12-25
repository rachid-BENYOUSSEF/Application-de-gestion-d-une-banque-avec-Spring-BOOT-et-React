// src/pages/ListeClients.js
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getAllClients, deleteClient } from "../api/api";

function ListeClients() {
  const navigate = useNavigate();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getAllClients();
      setClients(data);
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors du chargement des clients");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteClient(id);
      setClients(clients.filter(c => c.id !== id));
      setDeleteConfirm(null);
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de la suppression");
    }
  };

  const filteredClients = clients.filter(client =>
    client.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.prenom.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.numeroIdentite.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric' 
    });
  };

  if (loading) {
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
          <p style={{ margin: 0, color: "#4a5568", fontSize: "16px" }}>Chargement des clients...</p>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); }}`}</style>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      padding: "40px 20px",
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    }}>
      <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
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
          padding: "35px 40px",
          marginBottom: "30px",
          boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "20px"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
            <div style={{
              width: "60px",
              height: "60px",
              background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
              borderRadius: "15px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "30px",
              boxShadow: "0 8px 20px rgba(59, 130, 246, 0.3)"
            }}>
              📋
            </div>
            <div>
              <h1 style={{ margin: "0 0 5px 0", fontSize: "28px", color: "#1a202c", fontWeight: "700" }}>
                Liste des Clients
              </h1>
              <p style={{ margin: 0, color: "#718096", fontSize: "14px" }}>
                {filteredClients.length} client{filteredClients.length > 1 ? 's' : ''} trouvé{filteredClients.length > 1 ? 's' : ''}
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate("/agent")}
            style={{
              padding: "12px 24px",
              background: "linear-gradient(135deg, #6c757d 0%, #495057 100%)",
              color: "white",
              border: "none",
              borderRadius: "10px",
              cursor: "pointer",
              fontWeight: "600",
              fontSize: "14px",
              boxShadow: "0 4px 15px rgba(108, 117, 125, 0.3)",
              transition: "all 0.3s"
            }}
            onMouseOver={(e) => e.target.style.transform = "translateY(-2px)"}
            onMouseOut={(e) => e.target.style.transform = "translateY(0)"}
          >
            ← Retour
          </button>
        </div>

        {/* Barre de recherche */}
        <div style={{
          backgroundColor: "white",
          borderRadius: "20px",
          padding: "25px",
          marginBottom: "25px",
          boxShadow: "0 10px 40px rgba(0,0,0,0.1)"
        }}>
          <div style={{ position: "relative" }}>
            <span style={{
              position: "absolute",
              left: "18px",
              top: "50%",
              transform: "translateY(-50%)",
              fontSize: "20px",
              color: "#a0aec0"
            }}>
              🔍
            </span>
            <input
              type="text"
              placeholder="Rechercher par nom, prénom, email ou numéro d'identité..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: "100%",
                padding: "14px 14px 14px 50px",
                fontSize: "15px",
                border: "2px solid #e2e8f0",
                borderRadius: "12px",
                boxSizing: "border-box",
                outline: "none",
                transition: "all 0.3s"
              }}
              onFocus={(e) => e.target.style.borderColor = "#3b82f6"}
              onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
            />
          </div>
        </div>

        {/* Messages d'erreur */}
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

        {/* Liste des clients */}
        {filteredClients.length === 0 ? (
          <div style={{
            backgroundColor: "white",
            borderRadius: "20px",
            padding: "60px",
            textAlign: "center",
            boxShadow: "0 10px 40px rgba(0,0,0,0.1)"
          }}>
            <div style={{ fontSize: "80px", marginBottom: "20px" }}>👥</div>
            <h3 style={{ margin: "0 0 10px 0", color: "#1a202c", fontSize: "20px" }}>
              Aucun client trouvé
            </h3>
            <p style={{ margin: 0, color: "#718096", fontSize: "15px" }}>
              {searchTerm ? "Essayez avec d'autres critères de recherche" : "Commencez par ajouter des clients"}
            </p>
          </div>
        ) : (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))",
            gap: "20px"
          }}>
            {filteredClients.map((client) => (
              <div
                key={client.id}
                style={{
                  backgroundColor: "white",
                  borderRadius: "20px",
                  padding: "25px",
                  boxShadow: "0 10px 40px rgba(0,0,0,0.08)",
                  transition: "all 0.3s",
                  position: "relative"
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = "translateY(-5px)";
                  e.currentTarget.style.boxShadow = "0 15px 50px rgba(0,0,0,0.12)";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 10px 40px rgba(0,0,0,0.08)";
                }}
              >
                {/* Avatar et nom */}
                <div style={{ display: "flex", alignItems: "center", gap: "15px", marginBottom: "20px" }}>
                  <div style={{
                    width: "60px",
                    height: "60px",
                    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "28px",
                    color: "white",
                    fontWeight: "700",
                    flexShrink: 0
                  }}>
                    {client.prenom.charAt(0)}{client.nom.charAt(0)}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h3 style={{
                      margin: "0 0 4px 0",
                      fontSize: "18px",
                      color: "#1a202c",
                      fontWeight: "600",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap"
                    }}>
                      {client.prenom} {client.nom}
                    </h3>
                    <p style={{
                      margin: 0,
                      fontSize: "13px",
                      color: "#718096",
                      fontFamily: "monospace"
                    }}>
                      ID: {client.numeroIdentite}
                    </p>
                  </div>
                </div>

                {/* Informations */}
                <div style={{
                  padding: "15px",
                  backgroundColor: "#f7fafc",
                  borderRadius: "12px",
                  marginBottom: "15px"
                }}>
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    marginBottom: "8px",
                    fontSize: "14px",
                    color: "#4a5568"
                  }}>
                    <span>📧</span>
                    <span style={{
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap"
                    }}>
                      {client.email}
                    </span>
                  </div>
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    marginBottom: "8px",
                    fontSize: "14px",
                    color: "#4a5568"
                  }}>
                    <span>🎂</span>
                    <span>{formatDate(client.dateNaissance)}</span>
                  </div>
                  <div style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "8px",
                    fontSize: "14px",
                    color: "#4a5568"
                  }}>
                    <span style={{ flexShrink: 0 }}>📍</span>
                    <span style={{
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical"
                    }}>
                      {client.adresse}
                    </span>
                  </div>
                </div>

                {/* Boutons d'action */}
                <div style={{ display: "flex", gap: "10px" }}>
                 
                  <button
                    onClick={() => setDeleteConfirm(client.id)}
                    style={{
                      flex: 1,
                      padding: "10px",
                      fontSize: "14px",
                      fontWeight: "600",
                      background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
                      color: "white",
                      border: "none",
                      borderRadius: "8px",
                      cursor: "pointer",
                      transition: "all 0.2s"
                    }}
                    onMouseOver={(e) => e.target.style.transform = "scale(1.02)"}
                    onMouseOut={(e) => e.target.style.transform = "scale(1)"}
                  >
                    🗑️ Supprimer
                  </button>
                </div>

                {/* Modal de confirmation */}
                {deleteConfirm === client.id && (
                  <div style={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: "rgba(0,0,0,0.5)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    zIndex: 1000,
                    padding: "20px"
                  }}>
                    <div style={{
                      backgroundColor: "white",
                      borderRadius: "20px",
                      padding: "30px",
                      maxWidth: "400px",
                      boxShadow: "0 20px 60px rgba(0,0,0,0.3)"
                    }}>
                      <div style={{ fontSize: "50px", textAlign: "center", marginBottom: "20px" }}>
                        ⚠️
                      </div>
                      <h3 style={{
                        margin: "0 0 10px 0",
                        fontSize: "20px",
                        color: "#1a202c",
                        textAlign: "center"
                      }}>
                        Confirmer la suppression
                      </h3>
                      <p style={{
                        margin: "0 0 25px 0",
                        color: "#718096",
                        textAlign: "center",
                        fontSize: "14px",
                        lineHeight: "1.6"
                      }}>
                        Êtes-vous sûr de vouloir supprimer le client <strong>{client.prenom} {client.nom}</strong> ?
                        Cette action est irréversible.
                      </p>
                      <div style={{ display: "flex", gap: "12px" }}>
                        <button
                          onClick={() => setDeleteConfirm(null)}
                          style={{
                            flex: 1,
                            padding: "12px",
                            fontSize: "15px",
                            fontWeight: "600",
                            backgroundColor: "#e2e8f0",
                            color: "#4a5568",
                            border: "none",
                            borderRadius: "10px",
                            cursor: "pointer"
                          }}
                        >
                          Annuler
                        </button>
                        <button
                          onClick={() => handleDelete(client.id)}
                          style={{
                            flex: 1,
                            padding: "12px",
                            fontSize: "15px",
                            fontWeight: "600",
                            background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
                            color: "white",
                            border: "none",
                            borderRadius: "10px",
                            cursor: "pointer"
                          }}
                        >
                          Supprimer
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ListeClients;