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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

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

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="text-forest-800">Homeschooling Registration</CardTitle>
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
              <p className="text-red-500 text-sm mt-1">{errors.parentName.message}</p>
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
              <p className="text-red-500 text-sm mt-1">{errors.childrenNames.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="package">Package (Select 1) *</Label>
            <Select onValueChange={(value) => setValue('package', value as any)}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select a package" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1-day-discovery">1 Day Discovery</SelectItem>
                <SelectItem value="weekly-pod-plan">Weekly Pod Plan (4-Weeks)</SelectItem>
                <SelectItem value="project-based-module">Project-Based Module (5 Days)</SelectItem>
              </SelectContent>
            </Select>
            {errors.package && (
              <p className="text-red-500 text-sm mt-1">{errors.package.message}</p>
            )}
            <p className="text-sm text-forest-600 mt-1">
              Note: Rainy day activities include nature crafts, mapping indoors, and nature storytime
            </p>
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
              <p className="text-red-500 text-sm mt-1">{errors.focus.message}</p>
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
              <p className="text-red-500 text-sm mt-1">{errors.allergies.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                {...register('email')}
                className="mt-1"
              />
              {errors.email && (
                <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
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
                <p className="text-red-500 text-sm mt-1">{errors.phone.message}</p>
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
            <p className="text-red-500 text-sm mt-1">{errors.consent.message}</p>
          )}

          <Button 
            type="submit" 
            className="w-full bg-forest-600 hover:bg-forest-700"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Submitting...' : 'Submit Registration'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default HomeschoolingForm;