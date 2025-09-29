import React from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import KenyanExperiencesForm from '@/components/forms/KenyanExperiencesForm';
import { ArrowLeft, Mountain, Waves, Trees, Sun, Camera } from 'lucide-react';
import { Link } from 'react-router-dom';
const KenyanExperiences = () => {
  return <div className="min-h-screen bg-gradient-to-br from-forest-50 to-earth-50">
      <Navbar />
      
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="mb-8">
              <Link to="/" className="inline-flex items-center gap-2 text-forest-600 hover:text-forest-700 font-medium">
                <ArrowLeft size={20} />
                Back to Home
              </Link>
            </div>
            
            <div className="text-center mb-12">
              <h1 className="text-4xl md:text-5xl font-bold text-forest-800 mb-4">
                5-Day Kenyan Experiences
              </h1>
              <p className="text-lg text-forest-600 max-w-3xl mx-auto">
                Each 5-day camp is designed to progressively build resilience, teamwork, cultural awareness, and outdoor confidence through immersive Kenyan adventures.
              </p>
            </div>

            
          </div>
        </div>
      </div>
      
      <Footer />
    </div>;
};
export default KenyanExperiences;