import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Loader2, Lock } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { formatApiError, IMG_LOGO } from "./adminShared";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Label } from "../components/ui/label";

export default function AdminLogin() {
  const { user, login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/admin/enquiries" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await login(email, password);
      nav("/admin/enquiries");
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-km-soft px-4 font-inter" data-testid="admin-login-page">
      <form onSubmit={submit} className="w-full max-w-md bg-white p-10 shadow-[0_20px_60px_rgba(0,0,0,0.08)]" data-testid="admin-login-form">
        <img src={IMG_LOGO} alt="KM Foundation" className="mx-auto h-16 w-auto" />
        <div className="mt-8 flex items-center gap-2 text-lg font-semibold"><Lock className="h-5 w-5 text-km-red" /> Admin login</div>
        <p className="mt-1 text-sm text-[#777]">Sign in to view website enquiries.</p>
        <div className="mt-6 space-y-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} data-testid="admin-login-email" className="mt-1 h-11 rounded-none" />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} data-testid="admin-login-password" className="mt-1 h-11 rounded-none" />
          </div>
          {error && <p className="text-sm text-km-red" data-testid="admin-login-error">{error}</p>}
          <Button type="submit" disabled={loading} data-testid="admin-login-submit" className="h-11 w-full rounded-none bg-km-red hover:bg-km-redDark">
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Sign in
          </Button>
        </div>
      </form>
    </div>
  );
}
