// src/pages/CreateCompte.js
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createCompte, getClientByNumeroIdentite } from "../api/api";

function CreateCompte() {
  const navigate = useNavigate();
  const [numeroIdentite, setNumeroIdentite] = useState("");
  const [rib, setRib] = useState("");
  const [client, setClient] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);

  // Rechercher le client
  const handleSearchClient = async () => {
    if (!numeroIdentite.trim()) {
      setError("Veuillez entrer un numéro d'identité");
      return;
    }

    setError("");
    setSearchLoading(true);

    try {
      const clientData = await getClientByNumeroIdentite(numeroIdentite.trim());
      setClient(clientData);
      setSuccess(`Client trouvé : ${clientData.prenom} ${clientData.nom}`);
    } catch (err) {
      setError(err.response?.data?.message || "Client non trouvé");
      setClient(null);
    } finally {
      setSearchLoading(false);
    }
  };

  // Gérer la saisie du RIB
  const handleRibChange = (e) => {
    const value = e.target.value;
    // Supprimer tous les caractères non numériques
    const numbersOnly = value.replace(/\D/g, "");
    // Limiter à 24 chiffres
    const limited = numbersOnly.slice(0, 24);
    setRib(limited);
  };

  // Formater le RIB pour l'affichage (avec espaces)
  const formatRibDisplay = (ribValue) => {
    if (!ribValue) return "";
    return ribValue.match(/.{1,4}/g)?.join(" ") || ribValue;
  };

  // Créer le compte
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!client) {
      setError("Veuillez d'abord rechercher un client");
      return;
    }

    if (!rib) {
      setError("Le RIB est obligatoire");
      return;
    }

    if (rib.length !== 24) {
      setError("Le RIB doit contenir exactement 24 chiffres");
      return;
    }

    setLoading(true);

    try {
      const response = await createCompte({
        numeroIdentite: numeroIdentite.trim(),
        rib: rib
      });

      setSuccess(`Compte bancaire créé avec succès ! RIB: ${formatRibDisplay(response.rib)}`);

      // Réinitialiser après 3 secondes
      setTimeout(() => {
        setNumeroIdentite("");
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
      maxWidth: "700px",
      margin: "50px auto",
      padding: "30px",
      border: "1px solid #ddd",
      borderRadius: "8px",
      boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
    }}>
      <h2 style={{ textAlign: "center", marginBottom: "30px" }}>
        Nouveau Compte Bancaire
      </h2>

      {error && (
        <div style={{
          padding: "15px",
          marginBottom: "20px",
          backgroundColor: "#f8d7da",
          color: "#721c24",
          border: "1px solid #f5c6cb",
          borderRadius: "4px"
        }}>
          {error}
        </div>
      )}

      {success && (
        <div style={{
          padding: "15px",
          marginBottom: "20px",
          backgroundColor: "#d4edda",
          color: "#155724",
          border: "1px solid #c3e6cb",
          borderRadius: "4px"
        }}>
          {success}
        </div>
      )}

      {/* ÉTAPE 1 : Recherche du client */}
      <div style={{
        padding: "20px",
        backgroundColor: "#f8f9fa",
        borderRadius: "8px",
        marginBottom: "30px"
      }}>
        <h3 style={{ marginTop: 0, marginBottom: "15px" }}>
          1. Identification du client
        </h3>

        <div style={{ display: "flex", gap: "10px", alignItems: "flex-end" }}>
          <div style={{ flex: 1 }}>
            <label style={{
              display: "block",
              marginBottom: "5px",
              fontWeight: "bold"
            }}>
              Numéro d'identité *
            </label>
            <input
              type="text"
              value={numeroIdentite}
              onChange={(e) => setNumeroIdentite(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSearchClient();
                }
              }}
              placeholder="Ex: AB123456"
              disabled={searchLoading}
              style={{
                width: "100%",
                padding: "10px",
                fontSize: "16px",
                border: "1px solid #ddd",
                borderRadius: "4px",
                boxSizing: "border-box"
              }}
            />
          </div>

          <button
            type="button"
            onClick={handleSearchClient}
            disabled={searchLoading}
            style={{
              padding: "10px 20px",
              fontSize: "16px",
              backgroundColor: searchLoading ? "#ccc" : "#17a2b8",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: searchLoading ? "not-allowed" : "pointer",
              fontWeight: "bold"
            }}
          >
            {searchLoading ? "..." : "Rechercher"}
          </button>
        </div>

        {client && (
          <div style={{
            marginTop: "15px",
            padding: "10px",
            backgroundColor: "#d4edda",
            border: "1px solid #c3e6cb",
            borderRadius: "4px",
            color: "#155724"
          }}>
            ✓ Client : <strong>{client.prenom} {client.nom}</strong>
            <br />
            Email : {client.email}
          </div>
        )}
      </div>

      {/* ÉTAPE 2 : Création du compte */}
      <form onSubmit={handleSubmit}>
        <div style={{
          padding: "20px",
          backgroundColor: "#f8f9fa",
          borderRadius: "8px",
          marginBottom: "20px"
        }}>
          <h3 style={{ marginTop: 0, marginBottom: "15px" }}>
            2. Informations du compte
          </h3>

          <div style={{ marginBottom: "15px" }}>
            <label style={{
              display: "block",
              marginBottom: "5px",
              fontWeight: "bold"
            }}>
              RIB (24 chiffres) *
            </label>
            <input
              type="text"
              value={rib} // utiliser le state brut pour saisie
              onChange={handleRibChange}
              placeholder="0000 0000 0000 0000 0000 0000"
              disabled={!client}
              style={{
                width: "100%",
                padding: "12px",
                fontSize: "18px",
                border: "2px solid #ddd",
                borderRadius: "4px",
                boxSizing: "border-box",
                fontFamily: "monospace",
                letterSpacing: "2px",
                backgroundColor: client ? "white" : "#e9ecef",
                cursor: client ? "text" : "not-allowed"
              }}
            />
            {rib && (
              <div style={{ marginTop: "5px", fontFamily: "monospace", color: "#333" }}>
                {formatRibDisplay(rib)}
              </div>
            )}
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: "5px"
            }}>
              <small style={{ color: "#666", fontSize: "12px" }}>
                {rib.length}/24 chiffres
              </small>
              {rib.length === 24 && (
                <small style={{ color: "#28a745", fontSize: "12px", fontWeight: "bold" }}>
                  ✓ Complet
                </small>
              )}
            </div>
          </div>

          <div style={{
            padding: "10px",
            backgroundColor: "#fff3cd",
            border: "1px solid #ffc107",
            borderRadius: "4px",
            fontSize: "14px",
            color: "#856404"
          }}>
            ℹ️ Le compte sera créé avec le statut "Ouvert" (RG_10)
          </div>
        </div>

        <div style={{
          display: "flex",
          gap: "10px",
          marginTop: "30px"
        }}>
          <button
            type="submit"
            disabled={loading || !client || rib.length !== 24}
            style={{
              flex: 1,
              padding: "15px",
              fontSize: "16px",
              backgroundColor: loading || !client || rib.length !== 24 ? "#ccc" : "#28a745",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: loading || !client || rib.length !== 24 ? "not-allowed" : "pointer",
              fontWeight: "bold"
            }}
          >
            {loading ? "Création..." : "Créer le compte"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/dashboard-agent")}
            style={{
              flex: 1,
              padding: "15px",
              fontSize: "16px",
              backgroundColor: "#6c757d",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              fontWeight: "bold"
            }}
          >
            Annuler
          </button>
        </div>
      </form>

      <div style={{
        marginTop: "30px",
        padding: "15px",
        backgroundColor: "#e7f3ff",
        borderRadius: "4px",
        fontSize: "14px"
      }}>
        <strong>📋 Règles de gestion :</strong>
        <ul style={{ marginTop: "10px", paddingLeft: "20px", marginBottom: 0 }}>
          <li>RG_8 : Le numéro d'identité doit exister dans la base</li>
          <li>RG_9 : Le RIB doit contenir exactement 24 chiffres</li>
          <li>RG_10 : Le compte est créé avec le statut "OUVERT"</li>
        </ul>
      </div>
    </div>
  );
}

export default CreateCompte;
