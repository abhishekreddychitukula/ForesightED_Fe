import Sidebar from "../components/Sidebar"
import { useStore } from "../store"
import { Navigate } from "react-router-dom"

export default function MainLayout({ children }) {
  const { token } = useStore()

  // 🔒 Protect routes
  if (!token) {
    return <Navigate to="/login" />
  }

  return (
    <div style={{ display: "flex" }}>
      <Sidebar inboxCount={0} />

      <div style={{ flex: 1 }}>
        {children}
      </div>
    </div>
  )
}