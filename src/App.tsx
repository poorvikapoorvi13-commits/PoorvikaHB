import React from 'react';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { AppProvider, useApp } from './context/AppContext';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { ContactPage } from './pages/ContactPage';
import { DashboardPage } from './pages/DashboardPage';
import { EmploymentPage } from './pages/EmploymentPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { SchemesPage } from './pages/SchemesPage';
import { SkillsPage } from './pages/SkillsPage';
import { TrainingPage } from './pages/TrainingPage';

function PortalRouter() {
  const { route } = useApp();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar />
      <main className="flex-1">
        {route === 'home' && <HomePage />}
        {route === 'skills' && <SkillsPage />}
        {route === 'training' && <TrainingPage />}
        {route === 'employment' && <EmploymentPage />}
        {route === 'schemes' && <SchemesPage />}
        {route === 'about' && <AboutPage />}
        {route === 'contact' && <ContactPage />}
        {route === 'login' && <LoginPage />}
        {route === 'register' && <RegisterPage />}
        {route === 'dashboard' && <DashboardPage />}
        {route === 'admin' && <AdminPage />}
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <PortalRouter />
    </AppProvider>
  );
}
