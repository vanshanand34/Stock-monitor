const API_URL = `${process.env.REACT_APP_API_BASE_URL}/api/auth`;

export async function loginUser(email: string, password: string) {
  const response = await fetch(`${API_URL}/login/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.detail || "Login failed.");
  }

  const data = await response.json();

  localStorage.setItem("access_token", data.access);
  localStorage.setItem("refresh_token", data.refresh);

  return data;
}

export async function getCurrentUser() {
  const access = localStorage.getItem("access_token");

  const response = await fetch(`${API_URL}/me/`, {
    headers: {
      Authorization: `Bearer ${access}`,
    },
  });

  if (!response.ok) {
    throw new Error("Unable to retrieve user.");
  }

  return response.json();
}

export function logoutUser() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
}

export async function registerUser(data: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}) {
  const response = await fetch(`${API_URL}/register/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.detail || "Registration failed.");
  }

  const responseData = await response.json();
  return responseData;
}
