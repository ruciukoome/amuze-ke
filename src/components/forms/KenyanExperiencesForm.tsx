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

const kenyanExperiencesSchema = z.object({
  parentLeader: z.string().min(1, 'Parent/Leader name is required').max(100),
  participantNames: z.string().min(1, 'Participant names and ages are required').max(500),
  circuit: z.enum(['mt-kenya', 'coast', 'mara', 'chalbi', 'western']),
  dates: z.string().min(1, 'Dates are required'),
  transport: z.boolean().default(false),
  specialNeeds: z.string().max(500).optional(),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(1, 'Phone number is required').max(20),
  consent: z.boolean().refine(val => val === true, 'Consent is required')
});

type KenyanExperiencesFormData = z.infer<typeof kenyanExperiencesSchema>;

const KenyanExperiencesForm = () => {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm<KenyanExperiencesFormData>({
    resolver: zodResolver(kenyanExperiencesSchema),
    defaultValues: {
      transport: false,
      consent: false
    }
  });

  const onSubmit = async (data: KenyanExperiencesFormData) => {
    try {
      console.log('Kenyan Experiences form submission:', data);
      toast.success('Registration submitted successfully! We will contact you soon.');
    } catch (error) {
      toast.error('Failed to submit registration. Please try again.');
    }
  };

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="text-forest-800">5-Day Kenyan Experience Registration</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <Label htmlFor="parentLeader">Parent/Leader Name *</Label>
            <Input
              id="parentLeader"
              {...register('parentLeader')}
              className="mt-1"
            />
            {errors.parentLeader && (
              <p className="text-red-500 text-sm mt-1">{errors.parentLeader.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="participantNames">Child/Participant Name(s) & Age Range(s) *</Label>
            <Textarea
              id="participantNames"
              {...register('participantNames')}
              placeholder="e.g., John (12), Mary (14), Group of 15 children ages 10-13"
              className="mt-1"
            />
            {errors.participantNames && (
              <p className="text-red-500 text-sm mt-1">{errors.participantNames.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="circuit">Circuit *</Label>
            <Select onValueChange={(value) => setValue('circuit', value as any)}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select a circuit" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="mt-kenya">Mount Kenya</SelectItem>
                <SelectItem value="coast">Swahili Coast</SelectItem>
                <SelectItem value="mara">Mara</SelectItem>
                <SelectItem value="chalbi">Rift Valley (Chalbi)</SelectItem>
                <SelectItem value="western">Western Kenya</SelectItem>
              </SelectContent>
            </Select>
            {errors.circuit && (
              <p className="text-red-500 text-sm mt-1">{errors.circuit.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="dates">Preferred Dates *</Label>
            <Input
              id="dates"
              {...register('dates')}
              placeholder="Please specify your preferred dates"
              className="mt-1"
            />
            {errors.dates && (
              <p className="text-red-500 text-sm mt-1">{errors.dates.message}</p>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="transport"
              {...register('transport')}
            />
            <Label htmlFor="transport" className="text-sm">Transport Required</Label>
          </div>

          <div>
            <Label htmlFor="specialNeeds">Special/Medical Needs (Optional)</Label>
            <Textarea
              id="specialNeeds"
              {...register('specialNeeds')}
              placeholder="Please describe any special needs, medical conditions, or dietary restrictions"
              className="mt-1"
            />
            {errors.specialNeeds && (
              <p className="text-red-500 text-sm mt-1">{errors.specialNeeds.message}</p>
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
              I consent to participation in this 5-day experience and understand the activities and risks involved *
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

export default KenyanExperiencesForm;