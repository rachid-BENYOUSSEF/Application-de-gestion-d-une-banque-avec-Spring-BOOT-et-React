export function getToken() {
    return localStorage.getItem("token");
  }
  
  export function getRole() {
    return localStorage.getItem("role");
  }
  
  export function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    window.location.href = "/login";
  }
  
  // vérifie l'expiration du token (1h RG_3)
  export function isTokenExpired() {
    const token = getToken();
    if (!token) return true;
  
    const payload = JSON.parse(atob(token.split(".")[1]));
    const now = Date.now() / 1000;
  
    return payload.exp < now;
  }
  