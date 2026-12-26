
import Navbar from '../components/layouts/Navbar'
import { TodoAdd } from '../components/layouts/TodoAdd'
import { useAuth } from '../hooks/useAuth'

const Dashboard = () => {
  const { accountKey } = useAuth()

  return (
    <div className="min-h-svh bg-muted">
      <Navbar />
      <TodoAdd key={accountKey ?? "no-account"} />
    </div>
  )
}

export default Dashboard