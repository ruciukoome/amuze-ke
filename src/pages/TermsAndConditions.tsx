import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SEOHead from '@/components/SEOHead';

const TermsAndConditions = () => {
  return (
    <>
      <SEOHead 
        title="Terms and Conditions | Amuse Kenya"
        description="Terms and conditions for using Amuse Kenya services and website."
      />
      <Navbar />
      <main className="min-h-screen bg-background pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <h1 className="text-4xl font-bold text-foreground mb-8">Terms and Conditions</h1>
          <p className="text-muted-foreground mb-6">Last updated: {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
          
          <div className="prose prose-lg max-w-none text-foreground space-y-8">
            <section>
              <h2 className="text-2xl font-semibold mb-4">1. Acceptance of Terms</h2>
              <p className="text-muted-foreground leading-relaxed">
                By accessing and using the Amuse Kenya website and services, you accept and agree to be bound by these Terms and Conditions. If you do not agree to these terms, please do not use our services.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">2. Services Description</h2>
              <p className="text-muted-foreground leading-relaxed">
                Amuse Kenya provides outdoor education, forest adventures, camps, team building activities, and related services for children and groups at Karura Forest. Our services include but are not limited to day camps, holiday camps, school programs, birthday parties, and corporate team building experiences.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">3. Registration and Booking</h2>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>All participants must complete the registration process before participating in any program.</li>
                <li>Parents or guardians must provide accurate information for minors.</li>
                <li>Bookings are confirmed only upon receipt of payment.</li>
                <li>We reserve the right to refuse service to anyone at our discretion.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">4. Payment Terms</h2>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Full payment is required to confirm your booking unless otherwise specified.</li>
                <li>Payments can be made through our accepted payment methods.</li>
                <li>All prices are in Kenyan Shillings (KES) unless otherwise stated.</li>
                <li>Prices are subject to change without prior notice.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">5. Cancellation and Refund Policy</h2>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Cancellations made 7 or more days before the program start date are eligible for a full refund minus a 10% administrative fee.</li>
                <li>Cancellations made 3-6 days before the program start date are eligible for a 50% refund.</li>
                <li>Cancellations made less than 3 days before the program start date are non-refundable.</li>
                <li>No-shows are non-refundable.</li>
                <li>Amuse Kenya reserves the right to cancel programs due to insufficient enrollment or unforeseen circumstances, in which case a full refund will be provided.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">6. Safety and Liability</h2>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Parents and guardians must disclose any medical conditions, allergies, or special needs of participants.</li>
                <li>Participants must follow all safety instructions provided by our staff.</li>
                <li>Amuse Kenya is not liable for any personal injury, loss, or damage to personal property during activities, except where caused by our negligence.</li>
                <li>Parents and guardians are responsible for ensuring their children are fit to participate in physical activities.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">7. Photography and Media</h2>
              <p className="text-muted-foreground leading-relaxed">
                By participating in our programs, you consent to photographs and videos being taken and used for promotional and marketing purposes unless you explicitly opt out in writing before the program begins.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">8. Code of Conduct</h2>
              <p className="text-muted-foreground leading-relaxed">
                All participants are expected to behave respectfully towards staff, other participants, and the environment. Amuse Kenya reserves the right to dismiss any participant whose behavior is deemed inappropriate, without refund.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">9. Intellectual Property</h2>
              <p className="text-muted-foreground leading-relaxed">
                All content on this website, including text, images, logos, and graphics, is the property of Amuse Kenya and is protected by copyright laws. Unauthorized use is prohibited.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">10. Changes to Terms</h2>
              <p className="text-muted-foreground leading-relaxed">
                Amuse Kenya reserves the right to modify these terms at any time. Changes will be effective immediately upon posting on our website. Continued use of our services constitutes acceptance of the modified terms.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">11. Contact Information</h2>
              <p className="text-muted-foreground leading-relaxed">
                For questions about these Terms and Conditions, please contact us at{' '}
                <a href="mailto:info@amusekenya.co.ke" className="text-primary hover:underline">info@amusekenya.co.ke</a> or call{' '}
                <a href="tel:0114705763" className="text-primary hover:underline">0114 705 763</a>.
              </p>
            </section>
          </div>

          <div className="mt-12 pt-8 border-t border-border">
            <Link to="/" className="text-primary hover:underline">← Back to Home</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
};

export default TermsAndConditions;
