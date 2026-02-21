import Navbar from './components/Navbar.tsx'
import Hero from './components/Hero.tsx'
import abstractVideo from './assets/abstract.mp4'

function App() {
  return (
    <div className="bg-black">
      <div className="hero-block">
        {/* Background video (gradient) */}
        <video autoPlay muted loop className="absolute inset-0 h-full w-full object-cover">
          <source src={abstractVideo} type="video/mp4" />
        </video>
        <Navbar />
        <Hero />
      </div>
    </div>
  )
}

export default App
