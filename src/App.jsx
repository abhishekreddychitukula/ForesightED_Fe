import { BrowserRouter, Routes, Route } from "react-router-dom"
import LoginPage from "./pages/loginPage"
import MainLayout from "./layouts/MainLayout"
import ProtectedRoute from "./ProtectedRoute"
import {
  DashboardPage,
  SignalStreamPage,
  SignalDetailPage,
  InboxPage,
  SearchPage,
  ClustersPage,
  SourcesPage,
  PipelinePage
} from "./pages"

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public */}
        <Route path="/login" element={<LoginPage />} />
        {/* Protected */}
        <Route path="/" element={<ProtectedRoute><MainLayout><DashboardPage /></MainLayout></ProtectedRoute>} />
        <Route path="/signals" element={<ProtectedRoute><MainLayout><SignalStreamPage /></MainLayout></ProtectedRoute>} />
        <Route path="/signals/:id" element={<ProtectedRoute><MainLayout><SignalDetailPage /></MainLayout></ProtectedRoute>} />
        <Route path="/inbox" element={<ProtectedRoute><MainLayout><InboxPage /></MainLayout></ProtectedRoute>} />
        <Route path="/search" element={<ProtectedRoute><MainLayout><SearchPage /></MainLayout></ProtectedRoute>} />
        <Route path="/clusters" element={<ProtectedRoute><MainLayout><ClustersPage /></MainLayout></ProtectedRoute>} />
        <Route path="/sources" element={<ProtectedRoute><MainLayout><SourcesPage /></MainLayout></ProtectedRoute>} />
        <Route path="/pipeline" element={<ProtectedRoute><MainLayout><PipelinePage /></MainLayout></ProtectedRoute>} />

      </Routes>
    </BrowserRouter>
  )
}

export default App