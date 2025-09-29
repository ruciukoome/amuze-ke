import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import FlipCard from './shared/FlipCard';
import { Clock, Users, Baby } from 'lucide-react';
import dailyActivitiesImage from '@/assets/daily-activities.jpg';

const littleForestSchema = z.object({
  parentName: z.string().min(1, 'Parent name is required').max(100),
  childName: z.string().min(1, 'Child name is required').max(100),
  childAge: z.string().min(1, 'Child age is required'),
  daySelection: z.array(z.string()).min(1, 'Please select at least one day'),
  nannyOption: z.boolean().default(false),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(1, 'Phone number is required').max(20),
  consent: z.boolean().refine(val => val === true, 'Consent is required')
});

type LittleForestFormData = z.infer<typeof littleForestSchema>;

const LittleForestExplorersForm = () => {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting }
  } = useForm<LittleForestFormData>({
    resolver: zodResolver(littleForestSchema),
    defaultValues: {
      daySelection: [],
      nannyOption: false,
      consent: false
    }
  });

  const watchedDays = watch('daySelection') || [];

  const onSubmit = async (data: LittleForestFormData) => {
    try {
      console.log('Little Forest Explorers form submission:', data);
      toast.success('Registration submitted successfully! We will contact you soon.');
    } catch (error) {
      toast.error('Failed to submit registration. Please try again.');
    }
  };

  const handleDayChange = (day: string, checked: boolean) => {
    const currentDays = watchedDays;
    if (checked) {
      setValue('daySelection', [...currentDays, day]);
    } else {
      setValue('daySelection', currentDays.filter(d => d !== day));
    }
  };

  const frontContent = (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Little Forest Explorers</h2>
      <p className="text-sm opacity-90">(Ages 3 & Below)</p>
      <div className="flex items-center gap-2 text-sm">
        <Baby className="w-4 h-4" />
        <span>Early Development Focus</span>
      </div>
      <p className="text-sm leading-relaxed opacity-90">
        Nurture sensory exploration, early language acquisition (Swahili focus), and motor development.
      </p>
      <div className="space-y-2 text-xs">
        <p><strong>10:00</strong> Welcome Song & Nature Walk</p>
        <p><strong>10:30</strong> Mud Kitchen & Sensory Play</p>
        <p><strong>11:00</strong> Swahili Story Circle</p>
        <p><strong>11:30</strong> Nature Craft & Drumming</p>
        <p><strong>12:15</strong> Snack & Free Play</p>
      </div>
      <div className="flex flex-wrap gap-2 mt-4">
        {['Language', 'Motor Skills', 'Sensory Development', 'Rhythm'].map((skill) => (
          <span key={skill} className="text-xs bg-white/20 rounded-full px-2 py-1">
            {skill}
          </span>
        ))}
      </div>
      <p className="text-xs opacity-75 mt-4">Hover to register →</p>
    </div>
  );

  const backContent = (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-primary mb-4">Little Forest Explorers Registration</h3>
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

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="childName" className="text-sm">Child Name *</Label>
            <Input
              id="childName"
              {...register('childName')}
              className="mt-1"
            />
            {errors.childName && (
              <p className="text-destructive text-xs mt-1">{errors.childName.message}</p>
            )}
          </div>
          <div>
            <Label htmlFor="childAge" className="text-sm">Child Age *</Label>
            <Input
              id="childAge"
              {...register('childAge')}
              placeholder="e.g., 2 years"
              className="mt-1"
            />
            {errors.childAge && (
              <p className="text-destructive text-xs mt-1">{errors.childAge.message}</p>
            )}
          </div>
        </div>

        <div>
          <Label className="text-sm">Day Selection *</Label>
          <div className="mt-2 flex gap-4">
            {['Monday', 'Friday'].map((day) => (
              <div key={day} className="flex items-center space-x-2">
                <Checkbox
                  id={day}
                  checked={watchedDays.includes(day)}
                  onCheckedChange={(checked) => handleDayChange(day, checked as boolean)}
                />
                <Label htmlFor={day} className="text-sm">{day}</Label>
              </div>
            ))}
          </div>
          {errors.daySelection && (
            <p className="text-destructive text-xs mt-1">{errors.daySelection.message}</p>
          )}
        </div>

        <div className="flex items-center space-x-2">
          <Checkbox
            id="nannyOption"
            {...register('nannyOption')}
          />
          <Label htmlFor="nannyOption" className="text-sm">Nanny Required (Optional)</Label>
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
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-primary mb-6">
            Little Forest Explorers
          </h1>
          <p className="text-lg text-muted-foreground">
            Perfect for ages 3 and below - nurturing early development through nature
          </p>
        </div>

        <div className="flex justify-center">
          <FlipCard
            imageUrl={dailyActivitiesImage}
            imageAlt="Little Forest Explorers"
            frontContent={frontContent}
            backContent={backContent}
            className="max-w-md"
          />
        </div>
      </div>
    </div>
  );
};

export default LittleForestExplorersForm;