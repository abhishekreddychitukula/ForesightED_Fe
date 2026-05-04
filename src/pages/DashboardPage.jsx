// import { useEffect, useState } from "react"
// import api from "../api"
// import { SignalCard } from "../components/UIComponents"
// import Sidebar from "../components/Sidebar"

// export default function DashboardPage() {
//   const [signals, setSignals] = useState([])

//   useEffect(() => {
//     api.get("/signals")
//       .then(res => setSignals(res.data.signals))
//       .catch(err => console.error(err))
//   }, [])

//   return (
//     <div style={{ display: "flex" }}>
      
//       {/* Sidebar */}
//       <Sidebar inboxCount={0} />

//       {/* Main content */}
//       <div style={{ padding: 20, flex: 1 }}>
//         <h2>Signals</h2>

//         {signals.map(s => (
//           <SignalCard key={s.id} signal={s} />
//         ))}
//       </div>

//     </div>
//   )
// }