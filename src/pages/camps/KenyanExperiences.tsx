import React from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import KenyanExperiencesForm from '@/components/forms/KenyanExperiencesForm';
import { ArrowLeft, Mountain, Waves, Trees, Sun, Camera } from 'lucide-react';
import { Link } from 'react-router-dom';

const KenyanExperiences = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-forest-50 to-earth-50">
      <Navbar />
      
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="mb-8">
              <Link 
                to="/" 
                className="inline-flex items-center gap-2 text-forest-600 hover:text-forest-700 font-medium"
              >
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

            <div className="grid md:grid-cols-2 gap-12 mb-16">
              <div className="space-y-8">
                <div className="grid grid-cols-1 gap-6">
                  <div className="glass-card p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <Mountain className="text-forest-600" size={24} />
                      <h3 className="text-xl font-bold text-forest-800">Mount Kenya Experiences</h3>
                    </div>
                    <p className="text-forest-600 mb-3">Alpine hike, bushcraft, team course</p>
                    <div className="text-sm space-y-1">
                      <p><strong>Age 9-12:</strong> Independence Building</p>
                      <p><strong>Age 13-17:</strong> Expedition Leadership</p>
                    </div>
                  </div>
                  
                  <div className="glass-card p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <Waves className="text-sky-600" size={24} />
                      <h3 className="text-xl font-bold text-forest-800">Swahili Coastal Experiences</h3>
                    </div>
                    <p className="text-forest-600 mb-3">Marine ecology, kayaking, Swahili culture</p>
                    <div className="text-sm space-y-1">
                      <p><strong>Age 9-12:</strong> Water Confidence</p>
                      <p><strong>Age 13-17:</strong> Marine Stewardship</p>
                    </div>
                  </div>
                  
                  <div className="glass-card p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <Camera className="text-earth-600" size={24} />
                      <h3 className="text-xl font-bold text-forest-800">Mara Experiences</h3>
                    </div>
                    <p className="text-forest-600 mb-3">Game drives, Maasai culture immersion</p>
                    <div className="text-sm space-y-1">
                      <p><strong>Age 9-12:</strong> Wildlife Journaling</p>
                      <p><strong>Age 13-17:</strong> Conservation Projects</p>
                    </div>
                  </div>
                  
                  <div className="glass-card p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <Sun className="text-amber-600" size={24} />
                      <h3 className="text-xl font-bold text-forest-800">Rift Valley Experiences</h3>
                    </div>
                    <p className="text-forest-600 mb-3">Desert trek, camel safari, shelter build</p>
                    <div className="text-sm space-y-1">
                      <p><strong>Age 9-12:</strong> Resilience Building</p>
                      <p><strong>Age 13-17:</strong> Desert Survival Challenge</p>
                    </div>
                  </div>
                  
                  <div className="glass-card p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <Trees className="text-green-600" size={24} />
                      <h3 className="text-xl font-bold text-forest-800">Western Experiences</h3>
                    </div>
                    <p className="text-forest-600 mb-3">Kakamega biodiversity, cultural visits</p>
                    <div className="text-sm space-y-1">
                      <p><strong>Age 9-12:</strong> Curiosity Development</p>
                      <p><strong>Age 13-17:</strong> Community Project Leadership</p>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <KenyanExperiencesForm />
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

export default KenyanExperiences;