import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SEOHead from '@/components/SEOHead';
import { cmsService } from '@/services/cmsService';
import { Skeleton } from '@/components/ui/skeleton';
import { DEFAULT_PRIVACY_SECTIONS, type LegalSection } from '@/lib/privacyPolicySections';

interface LegalPageContent {
  title: string;
  lastUpdated: string;
  sections: LegalSection[];
}

const defaultContent: LegalPageContent = {
  title: 'Privacy Policy',
  lastUpdated: new Date().toISOString(),
  sections: DEFAULT_PRIVACY_SECTIONS,
};

const PrivacyPolicy = () => {
  const [content, setContent] = useState<LegalPageContent>(defaultContent);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadContent();
  }, []);

  const loadContent = async () => {
    try {
      const data = await cmsService.getContentBySlug('privacy-policy', 'page');
      if (data && data.metadata && data.status === 'published') {
        setContent(data.metadata);
      }
    } catch (error) {
      console.error('Error loading privacy content:', error);
    }
    setIsLoading(false);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB', { 
      day: 'numeric', 
      month: 'long', 
      year: 'numeric' 
    });
  };

  return (
    <>
      <SEOHead 
        title="Privacy Policy | Amuse Kenya"
        description="Privacy policy for Amuse Kenya - how we collect, use, and protect your personal information."
        canonical="https://amusekenya.co.ke/privacy-policy"
      />
      <Navbar />
      <main className="min-h-screen bg-background pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          {isLoading ? (
            <div className="space-y-6">
              <Skeleton className="h-12 w-3/4" />
              <Skeleton className="h-6 w-1/4" />
              {[...Array(5)].map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="h-8 w-1/2" />
                  <Skeleton className="h-20 w-full" />
                </div>
              ))}
            </div>
          ) : (
            <>
              <h1 className="text-4xl font-bold text-foreground mb-8">{content.title}</h1>
              <p className="text-muted-foreground mb-6">
                Last updated: {formatDate(content.lastUpdated)}
              </p>
              
              <div className="prose prose-lg max-w-none text-foreground space-y-8">
                {content.sections.map((section, index) => (
                  <section key={section.id}>
                    <h2 className="text-2xl font-semibold mb-4">
                      {index + 1}. {section.title}
                    </h2>
                    <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                      {section.content}
                    </p>
                  </section>
                ))}
              </div>

              <div className="mt-12 pt-8 border-t border-border">
                <Link to="/" className="text-primary hover:underline">← Back to Home</Link>
              </div>
            </>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
};

export default PrivacyPolicy;
