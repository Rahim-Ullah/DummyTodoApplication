
import { Route, Routes } from "react-router-dom"
import { ThemeProvider } from "./Context/theme-provider"
import LoginPage from "./pages/Loginpage"
import SignupPage from "./pages/Signuppage"
import HomePage from "./pages/HomePage"
import Dashboard  from "./pages/Dashboard"
import NotFound from "./pages/NotFound"
import ProtectedRoute from "./routes/ProtectedRoute"
import GuestRoute from "./routes/GuestRoute"
import { AuthProvider } from "./Context/AuthProvider"
import { CursorAtmosphere } from "./components/layouts/CursorAtmosphere"



const App = () => {
  return (
    <>
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <CursorAtmosphere />
      <AuthProvider>
        <Routes>
        
        <Route path="/signup" element={<GuestRoute><SignupPage /></GuestRoute>}/>
        <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>}/>
        <Route path="/" element={<HomePage />}/>
        <Route path="/dashboard" element=
            {<ProtectedRoute>
                <Dashboard/>
            </ProtectedRoute>}
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </ThemeProvider>
    
    </>
  )
}

export default App
