import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import campingImage from '@/assets/camping.jpg';
import adventureImage from '@/assets/adventure.jpg';
import dailyActivitiesImage from '@/assets/daily-activities.jpg';

const homeschoolingSchema = z.object({
  parentName: z.string().min(1, 'Parent name is required').max(100),
  childrenNames: z.string().min(1, 'Children names and birth years are required').max(500),
  package: z.enum(['1-day-discovery', 'weekly-pod-plan', 'project-based-module']),
  focus: z.array(z.string()).min(1, 'Please select at least one focus area'),
  transport: z.boolean().default(false),
  meal: z.boolean().default(false),
  allergies: z.string().max(500).optional(),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(1, 'Phone number is required').max(20),
  consent: z.boolean().refine(val => val === true, 'Consent is required')
});

type HomeschoolingFormData = z.infer<typeof homeschoolingSchema>;

const HomeschoolingForm = () => {
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting }
  } = useForm<HomeschoolingFormData>({
    resolver: zodResolver(homeschoolingSchema),
    defaultValues: {
      focus: [],
      transport: false,
      meal: false,
      consent: false
    }
  });

  const watchedFocus = watch('focus') || [];

  const onSubmit = async (data: HomeschoolingFormData) => {
    try {
      console.log('Homeschooling form submission:', data);
      toast.success('Registration submitted successfully! We will contact you soon.');
    } catch (error) {
      toast.error('Failed to submit registration. Please try again.');
    }
  };

  const handleFocusChange = (value: string, checked: boolean) => {
    const currentFocus = watchedFocus;
    if (checked) {
      setValue('focus', [...currentFocus, value]);
    } else {
      setValue('focus', currentFocus.filter(item => item !== value));
    }
  };

  const packages = [
    {
      id: '1-day-discovery',
      title: '1-Day Discovery',
      image: dailyActivitiesImage,
      description: '10:00 Nature Circle | 10:15 Guided Lesson | 11:15 Journaling | 12:30 Project Build | 1:30 Math-in-Nature | 2:30 Reflection',
      skills: 'Observation, Sports, Teamwork, Journaling'
    },
    {
      id: 'weekly-pod-plan',
      title: 'Weekly Pod Plan (4-Weeks)',
      image: campingImage,
      description: 'Each week builds on a theme: Week 1 – Ecology, Week 2 – Navigation, Week 3 – Survival, Week 4 – Showcase',
      skills: 'Progressive Learning, Leadership, Presentation Skills'
    },
    {
      id: 'project-based-module',
      title: 'Project-Based Module (5 Days)',
      image: adventureImage,
      description: 'Day 1 – Research, Day 2 – Build, Day 3 – Field Study, Day 4 – Prepare Presentation, Day 5 – Present',
      skills: 'Research, Collaboration, Critical Thinking'
    }
  ];

  const handlePackageSelect = (packageId: string) => {
    setSelectedPackage(packageId);
    setValue('package', packageId as any);
    setShowForm(true);
  };

  return (
    <div className="max-w-7xl mx-auto p-4">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-primary mb-4">Homeschooling Outdoor Experiences</h1>
        <p className="text-lg text-muted-foreground">
          Structured integration of physical education and nature immersion. Sports modules include mini athletics, relay races, and cooperative games to build physical literacy.
        </p>
      </div>

      {!showForm ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className="group relative h-80 cursor-pointer"
              onClick={() => handlePackageSelect(pkg.id)}
            >
              <div className="relative w-full h-full [transform-style:preserve-3d] transition-transform duration-700 group-hover:[transform:rotateY(180deg)]">
                {/* Front of card */}
                <div className="absolute inset-0 w-full h-full [backface-visibility:hidden] rounded-xl overflow-hidden">
                  <div className="relative w-full h-full">
                    <img 
                      src={pkg.image} 
                      alt={pkg.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                      <h3 className="text-2xl font-bold mb-2">{pkg.title}</h3>
                      <p className="text-sm opacity-90 mb-2">{pkg.description}</p>
                      <p className="text-xs font-medium text-accent">Skills: {pkg.skills}</p>
                    </div>
                  </div>
                </div>

                {/* Back of card */}
                <div className="absolute inset-0 w-full h-full [backface-visibility:hidden] [transform:rotateY(180deg)] bg-primary text-white rounded-xl p-6 flex flex-col justify-center items-center">
                  <h3 className="text-2xl font-bold mb-4">{pkg.title}</h3>
                  <p className="text-center mb-6">{pkg.description}</p>
                  <div className="text-center">
                    <p className="text-sm font-medium mb-4">Skills: {pkg.skills}</p>
                    <Button 
                      variant="secondary" 
                      className="bg-white text-primary hover:bg-white/90"
                    >
                      Select This Package
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="max-w-2xl mx-auto">
          <Button 
            variant="outline" 
            onClick={() => setShowForm(false)}
            className="mb-6"
          >
            ← Back to Packages
          </Button>
          
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-primary">Homeschooling Registration</CardTitle>
              {selectedPackage && (
                <p className="text-muted-foreground">
                  Selected Package: {packages.find(p => p.id === selectedPackage)?.title}
                </p>
              )}
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div>
                  <Label htmlFor="parentName">Parent Name *</Label>
                  <Input
                    id="parentName"
                    {...register('parentName')}
                    className="mt-1"
                  />
                  {errors.parentName && (
                    <p className="text-destructive text-sm mt-1">{errors.parentName.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="childrenNames">Children Name(s) and Year of Birth *</Label>
                  <Textarea
                    id="childrenNames"
                    {...register('childrenNames')}
                    placeholder="e.g., John (2015), Mary (2018)"
                    className="mt-1"
                  />
                  {errors.childrenNames && (
                    <p className="text-destructive text-sm mt-1">{errors.childrenNames.message}</p>
                  )}
                </div>

                <div>
                  <Label>Focus Areas *</Label>
                  <div className="mt-2 space-y-2">
                    {['STEM', 'History', 'Multi-Subject'].map((focus) => (
                      <div key={focus} className="flex items-center space-x-2">
                        <Checkbox
                          id={focus}
                          checked={watchedFocus.includes(focus)}
                          onCheckedChange={(checked) => handleFocusChange(focus, checked as boolean)}
                        />
                        <Label htmlFor={focus} className="text-sm">{focus}</Label>
                      </div>
                    ))}
                  </div>
                  {errors.focus && (
                    <p className="text-destructive text-sm mt-1">{errors.focus.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="transport"
                      {...register('transport')}
                    />
                    <Label htmlFor="transport" className="text-sm">Transport Required</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="meal"
                      {...register('meal')}
                    />
                    <Label htmlFor="meal" className="text-sm">Meal Required</Label>
                  </div>
                </div>

                <div>
                  <Label htmlFor="allergies">Allergies (Optional)</Label>
                  <Textarea
                    id="allergies"
                    {...register('allergies')}
                    placeholder="Please describe any allergies or dietary restrictions"
                    className="mt-1"
                  />
                  {errors.allergies && (
                    <p className="text-destructive text-sm mt-1">{errors.allergies.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      {...register('email')}
                      className="mt-1"
                    />
                    {errors.email && (
                      <p className="text-destructive text-sm mt-1">{errors.email.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone Number *</Label>
                    <Input
                      id="phone"
                      {...register('phone')}
                      className="mt-1"
                    />
                    {errors.phone && (
                      <p className="text-destructive text-sm mt-1">{errors.phone.message}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="consent"
                    {...register('consent')}
                  />
                  <Label htmlFor="consent" className="text-sm">
                    I consent to my child participating in the program and understand the activities involved *
                  </Label>
                </div>
                {errors.consent && (
                  <p className="text-destructive text-sm mt-1">{errors.consent.message}</p>
                )}

                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Registration'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
      
      <div className="mt-8 text-center text-sm text-muted-foreground">
        <p>Note: Rainy day activities include nature crafts, mapping indoors, and nature storytime</p>
      </div>
    </div>
  );
};

export default HomeschoolingForm;