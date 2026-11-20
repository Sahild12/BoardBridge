import { api, setToken } from "./api";

export const authApi = {
  async register({ name, email, password, phone, location }) {
    return api.post("/auth/register", { name, email, password, phone, location });
  },

  async login({ email, password }) {
    const res = await api.post("/auth/login", { email, password });
    if (res?.data?.token) {
      setToken(res.data.token);
    }
    return res;
  },

  async getMe() {
    return api.get("/auth/me");
  },

  logout() {
    setToken(null);
  },
};
