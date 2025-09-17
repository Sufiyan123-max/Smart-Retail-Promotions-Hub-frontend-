import React from 'react'
import CampaignForm from './components/CampaignForm'

export default function App() {
  return (
    <div className="app-root">
      <div className="app-container">
        <header className="app-hero">
          <div>
            <h1>Smart Retail Promotions Hub</h1>
            <p className="subtitle">Create, manage and publish promotional campaigns — fast and simple.</p>
          </div>
        </header>

        <main>
          <CampaignForm />
        </main>
      </div>
    </div>
  )
}
