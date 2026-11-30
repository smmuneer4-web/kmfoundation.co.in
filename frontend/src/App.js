import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "./components/ui/sonner";
import { AuthProvider } from "./context/AuthContext";
import Layout from "./components/layout/Layout";
import Home from "./pages/Home";
import About from "./pages/About";
import Services from "./pages/Services";
import Abroad from "./pages/Abroad";
import Domestic from "./pages/Domestic";
import Careers from "./pages/Careers";
import Blog from "./pages/Blog";
import Contact from "./pages/Contact";
import Legal from "./pages/Legal";
import AdminLogin from "./pages/AdminLogin";
import AdminEnquiries from "./pages/AdminEnquiries";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about-us" element={<About />} />
            <Route path="/sevices" element={<Services />} />
            <Route path="/services" element={<Navigate to="/sevices" replace />} />
            <Route path="/abroad-admissions" element={<Abroad />} />
            <Route path="/domestic-admission" element={<Domestic />} />
            <Route path="/careers" element={<Careers />} />
            <Route path="/blog-page" element={<Blog />} />
            <Route path="/contact-us" element={<Contact />} />
            <Route path="/privacy" element={<Legal kind="privacy" />} />
            <Route path="/terms-of-use" element={<Legal kind="terms" />} />
          </Route>
          <Route path="/admin" element={<AdminLogin />} />
          <Route path="/admin/enquiries" element={<AdminEnquiries />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-center" richColors />
    </AuthProvider>
  );
}

export default App;
