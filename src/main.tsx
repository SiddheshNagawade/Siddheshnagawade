import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import App from "./App"
import { Visits } from "./components/site/Visits"
import { THEME } from "./theme"
import { makeGrain } from "./lib/grain"
import "./index.css"

document.documentElement.dataset.theme = THEME
makeGrain()

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
      <Visits />
    </BrowserRouter>
  </StrictMode>,
)
