import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import FlipCard from './shared/FlipCard';
import { Clock, Users, Target } from 'lucide-react';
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

const HomeschoolingFlipForm = () => {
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
      time: '6 hours',
      description: '10:00 Nature Circle | 10:15 Guided Lesson | 11:15 Journaling | 12:30 Project Build | 1:30 Math-in-Nature | 2:30 Reflection',
      skills: ['Observation', 'Sports', 'Teamwork', 'Journaling']
    },
    {
      id: 'weekly-pod-plan',
      title: 'Weekly Pod Plan (4-Weeks)',
      image: campingImage,
      time: '4 weeks',
      description: 'Each week builds on a theme: Week 1 – Ecology, Week 2 – Navigation, Week 3 – Survival, Week 4 – Showcase',
      skills: ['Progressive Learning', 'Leadership', 'Presentation Skills']
    },
    {
      id: 'project-based-module',
      title: 'Project-Based Module (5 Days)',
      image: adventureImage,
      time: '5 days',
      description: 'Day 1 – Research, Day 2 – Build, Day 3 – Field Study, Day 4 – Prepare Presentation, Day 5 – Present',
      skills: ['Research', 'Collaboration', 'Critical Thinking']
    }
  ];

  const createFrontContent = (pkg: typeof packages[0]) => (
    <div className="space-y-4">
      <h3 className="text-2xl font-bold">{pkg.title}</h3>
      <div className="flex items-center gap-2 text-sm">
        <Clock className="w-4 h-4" />
        <span>{pkg.time}</span>
      </div>
      <p className="text-sm leading-relaxed opacity-90">{pkg.description}</p>
      <div className="flex flex-wrap gap-2">
        {pkg.skills.map((skill, index) => (
          <span key={index} className="text-xs bg-white/20 rounded-full px-3 py-1">
            {skill}
          </span>
        ))}
      </div>
      <p className="text-xs opacity-75 mt-4">Hover to register →</p>
    </div>
  );

  const createBackContent = (pkg: typeof packages[0]) => (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-primary mb-4">{pkg.title} Registration</h3>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <Label htmlFor="parentName" className="text-sm">Parent Name *</Label>
          <Input
            id="parentName"
            {...register('parentName')}
            className="mt-1"
          />
          {errors.parentName && (
            <p className="text-destructive text-xs mt-1">{errors.parentName.message}</p>
          )}
        </div>

        <div>
          <Label htmlFor="childrenNames" className="text-sm">Children Name(s) and Year of Birth *</Label>
          <Textarea
            id="childrenNames"
            {...register('childrenNames')}
            placeholder="e.g., John (2015), Mary (2018)"
            className="mt-1 min-h-[60px] text-xs"
          />
          {errors.childrenNames && (
            <p className="text-destructive text-xs mt-1">{errors.childrenNames.message}</p>
          )}
        </div>

        <div>
          <Label className="text-sm">Package</Label>
          <Select onValueChange={(value) => setValue('package', value as any)}>
            <SelectTrigger className="mt-1">
              <SelectValue placeholder={pkg.title} />
            </SelectTrigger>
            <SelectContent>
              {packages.map((p) => (
                <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-sm">Focus Areas *</Label>
          <div className="mt-2 flex flex-wrap gap-3">
            {['STEM', 'History', 'Multi-Subject'].map((focus) => (
              <div key={focus} className="flex items-center space-x-2">
                <Checkbox
                  id={focus}
                  checked={watchedFocus.includes(focus)}
                  onCheckedChange={(checked) => handleFocusChange(focus, checked as boolean)}
                />
                <Label htmlFor={focus} className="text-xs">{focus}</Label>
              </div>
            ))}
          </div>
          {errors.focus && (
            <p className="text-destructive text-xs mt-1">{errors.focus.message}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center space-x-2">
            <Checkbox id="transport" {...register('transport')} />
            <Label htmlFor="transport" className="text-xs">Transport Required</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox id="meal" {...register('meal')} />
            <Label htmlFor="meal" className="text-xs">Meal Required</Label>
          </div>
        </div>

        <div>
          <Label htmlFor="allergies" className="text-sm">Allergies (Optional)</Label>
          <Textarea
            id="allergies"
            {...register('allergies')}
            placeholder="Describe any allergies"
            className="mt-1 min-h-[50px] text-xs"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="email" className="text-sm">Email *</Label>
            <Input
              id="email"
              type="email"
              {...register('email')}
              className="mt-1"
            />
            {errors.email && (
              <p className="text-destructive text-xs mt-1">{errors.email.message}</p>
            )}
          </div>
          <div>
            <Label htmlFor="phone" className="text-sm">Phone *</Label>
            <Input
              id="phone"
              {...register('phone')}
              className="mt-1"
            />
            {errors.phone && (
              <p className="text-destructive text-xs mt-1">{errors.phone.message}</p>
            )}
          </div>
        </div>

        <div className="flex items-start space-x-2">
          <Checkbox
            id="consent"
            {...register('consent')}
            className="mt-1"
          />
          <Label htmlFor="consent" className="text-xs leading-relaxed">
            I consent to my child participating in the program *
          </Label>
        </div>
        {errors.consent && (
          <p className="text-destructive text-xs mt-1">{errors.consent.message}</p>
        )}

        <Button 
          type="submit" 
          className="w-full"
          size="sm"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Submitting...' : 'Submit Registration'}
        </Button>
      </form>
    </div>
  );

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-primary mb-6">
            Homeschooling Outdoor Experiences
          </h1>
          <p className="text-lg text-muted-foreground max-w-4xl mx-auto">
            Structured integration of physical education and nature immersion. Sports modules include 
            mini athletics, relay races, and cooperative games to build physical literacy.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {packages.map((pkg) => (
            <FlipCard
              key={pkg.id}
              imageUrl={pkg.image}
              imageAlt={pkg.title}
              frontContent={createFrontContent(pkg)}
              backContent={createBackContent(pkg)}
            />
          ))}
        </div>

        {/* Rainy Day Activities */}
        <div className="text-center bg-secondary/10 rounded-2xl p-8">
          <h3 className="text-xl font-semibold text-secondary mb-4">Rainy Day Activities</h3>
          <p className="text-muted-foreground mb-4">
            Nature crafts, mapping indoors, and nature storytime
          </p>
          <div className="flex justify-center flex-wrap gap-2">
            {['Adaptability', 'Sensory Play', 'Creative Thinking'].map((skill, index) => (
              <span key={index} className="text-xs bg-secondary/20 text-secondary rounded-full px-3 py-1">
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomeschoolingFlipForm;