import React from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import HomeschoolingForm from '@/components/forms/HomeschoolingForm';
import { ArrowLeft, Calendar, Users, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
const SummerCamps = () => {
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
                Homeschooling Outdoor Experiences
              </h1>
              <p className="text-lg text-forest-600 max-w-3xl mx-auto">
                Structured integration of physical education and nature immersion. Sports modules include mini athletics, relay races, and cooperative games to build physical literacy.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-12 mb-16">
              

              <div>
                <HomeschoolingForm />
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>;
};
export default SummerCamps;