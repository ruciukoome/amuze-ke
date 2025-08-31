import React, { useState } from 'react';
import { MessageSquare, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
  Sheet, 
  SheetContent, 
  SheetDescription, 
  SheetHeader, 
  SheetTitle, 
  SheetTrigger 
} from '@/components/ui/sheet';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Helmet } from 'react-helmet-async';

const faqData = [
  {
    question: "What age groups do you cater for?",
    answer: "We welcome children aged 3-17 years. Our programs are designed with age-appropriate activities to ensure every child has a safe and engaging experience in nature."
  },
  {
    question: "Where are your activities located?",
    answer: "All our programs take place at the beautiful Karura Forest in Nairobi. This urban forest provides the perfect setting for outdoor education and adventure activities."
  },
  {
    question: "What should my child bring for activities?",
    answer: "We recommend comfortable outdoor clothing, closed shoes, a water bottle, and sun protection. We provide all necessary equipment for activities. Detailed packing lists are sent before each program."
  },
  {
    question: "Do you offer birthday party packages?",
    answer: "Yes! We create memorable birthday celebrations in nature with age-appropriate games, forest exploration, and adventure activities. Contact us to customize a party package for your child."
  },
  {
    question: "What safety measures do you have in place?",
    answer: "Safety is our top priority. All our instructors are trained in first aid, we maintain low instructor-to-child ratios, and we follow strict safety protocols for all activities in the forest environment."
  },
  {
    question: "How do I register for programs?",
    answer: "You can register through our website, call us directly, or visit us at Karura Forest. We recommend booking in advance as our programs often fill up quickly."
  },
  {
    question: "Do you offer school group programs?",
    answer: "Absolutely! We provide educational outdoor programs for schools, including curriculum-aligned activities that combine learning with adventure in the forest setting."
  },
  {
    question: "What happens if it rains?",
    answer: "Light rain doesn't stop the adventure! We have covered areas and rain-appropriate activities. In case of heavy rain or unsafe weather, we'll reschedule your program."
  }
];

const FloatingFAQ: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqData.map(faq => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  };

  return (
    <>
      <Helmet>
        <script type="application/ld+json">
          {JSON.stringify(faqSchema)}
        </script>
      </Helmet>
      
      <TooltipProvider>
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <Tooltip>
            <TooltipTrigger asChild>
              <SheetTrigger asChild>
                <Button
                  className="fixed bottom-6 left-6 z-50 h-14 w-14 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 bg-primary hover:bg-primary/90"
                  size="icon"
                  aria-label="Open FAQ"
                >
                  <MessageSquare className="h-6 w-6" />
                </Button>
              </SheetTrigger>
            </TooltipTrigger>
            <TooltipContent side="right" className="mr-2">
              <p>Frequently Asked Questions</p>
            </TooltipContent>
          </Tooltip>

          <SheetContent side="left" className="w-full sm:max-w-md">
            <SheetHeader className="space-y-2">
              <SheetTitle className="text-xl font-bold text-primary">
                Frequently Asked Questions
              </SheetTitle>
              <SheetDescription className="text-muted-foreground">
                Find answers to common questions about Amuse Kenya's forest adventures and programs.
              </SheetDescription>
            </SheetHeader>

            <div className="mt-6 space-y-4">
              <Accordion type="single" collapsible className="w-full">
                {faqData.map((faq, index) => (
                  <AccordionItem key={index} value={`item-${index}`}>
                    <AccordionTrigger className="text-left hover:text-primary transition-colors">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground leading-relaxed">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>

              <div className="mt-8 p-4 rounded-lg bg-secondary/20 border border-secondary/40">
                <h3 className="font-semibold text-primary mb-2">Still have questions?</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Can't find what you're looking for? Get in touch with us directly.
                </p>
                <Button variant="outline" size="sm" className="w-full">
                  Contact Us
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </TooltipProvider>
    </>
  );
};

export default FloatingFAQ;