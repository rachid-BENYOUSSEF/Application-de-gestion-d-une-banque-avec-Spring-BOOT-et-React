import { getRole } from "../api/api";

// Vérifie l'accès à certaines fonctionnalités
export function allowAccess(roleRequired) {
  const role = getRole();
  return role === roleRequired;
}

// Vérifie si l'utilisateur a l'un des rôles requis
export function hasAnyRole(rolesRequired) {
  const role = getRole();
  return rolesRequired.includes(role);
}