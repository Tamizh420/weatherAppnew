import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import User from './components/User.jsx'
function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <User />
    </>
  )
}

export default App
