import React from "react";
import { Navigate } from "react-router-dom";
import { getToken, getRole } from "../api/api";

export default function ProtectedRoute({ children, roles }) {
  const token = getToken();
  const role = getRole();

  if (!token) return <Navigate to="/login" />;

  if (roles && !roles.includes(role))
    return <p style={{ color: "red", fontSize: 20 }}>
      Vous n’avez pas le droit d’accéder à cette fonctionnalité. <br/>
      Veuillez contacter votre administrateur.
    </p>;

  return children;
}
