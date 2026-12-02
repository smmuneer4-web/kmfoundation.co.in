import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "./components/ui/sonner";
import { AuthProvider } from "./context/AuthContext";
import Layout from "./components/layout/Layout";
import PageRenderer from "./components/cms/PageRenderer";
import { ContentProvider } from "./context/ContentContext";
import { VideoProvider } from "./context/VideoContext";
import AdminContent from "./pages/AdminContent";
import AdminSeo from "./pages/AdminSeo";
import NotFound from "./components/seo/SeoHead";
import AdminLogin from "./pages/AdminLogin";
import Article from "./pages/Article";
import AdminEnquiries from "./pages/AdminEnquiries";

function App() {
  return (
    <AuthProvider>
      <ContentProvider>
      <VideoProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<PageRenderer key="home" slug="home" />} />
            <Route path="/about-us" element={<PageRenderer key="about" slug="about" />} />
            <Route path="/sevices" element={<PageRenderer key="services" slug="services" />} />
            <Route path="/abroad-admissions" element={<PageRenderer key="abroad" slug="abroad" />} />
            <Route path="/domestic-admission" element={<PageRenderer key="domestic" slug="domestic" />} />
            <Route path="/careers" element={<PageRenderer key="careers" slug="careers" />} />
            <Route path="/blog-page" element={<PageRenderer key="blog" slug="blog" />} />
            <Route path="/contact-us" element={<PageRenderer key="contact" slug="contact" />} />
            <Route path="/services" element={<Navigate to="/sevices" replace />} />
            <Route path="/privacy" element={<PageRenderer key="privacy" slug="privacy" />} />
            <Route path="/terms-of-use" element={<PageRenderer key="terms" slug="terms" />} />
            <Route path="/mbbs-abroad" element={<PageRenderer key="mbbs" slug="mbbs" />} />
            <Route path="/study-abroad" element={<PageRenderer key="studyabroad" slug="studyabroad" />} />
            <Route path="/blog/:slug" element={<Article />} />
            <Route path="*" element={<NotFound />} />
          </Route>
          <Route path="/admin" element={<AdminLogin />} />
          <Route path="/admin/enquiries" element={<AdminEnquiries />} />
          <Route path="/admin/content" element={<AdminContent />} />
          <Route path="/admin/seo" element={<AdminSeo />} />
        </Routes>
      </BrowserRouter>
      </VideoProvider>
      </ContentProvider>
      <Toaster position="top-center" richColors />
    </AuthProvider>
  );
}

export default App;
