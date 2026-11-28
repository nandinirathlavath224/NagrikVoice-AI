import React from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Services from "./components/Services";
import HowItWorks from "./components/HowItWorks";
import VoiceComplaint from "./components/VoiceComplaint";
import TrackComplaint from "./components/TrackComplaint";
import "./App.css";
import AdminDashboard from "./components/AdminDashboard";

function App() {
  return (
    <>
      <Navbar />

      <main>
        <Hero />
        <Services />
        <HowItWorks />
        <VoiceComplaint />
        <TrackComplaint />
        <AdminDashboard />
      </main>
    </>
  );
}

export default App;