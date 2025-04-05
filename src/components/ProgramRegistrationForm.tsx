
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/use-toast";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getProgram, addRegistration } from "@/services/dataService";

// Define schemas for form validation
const childSchema = z.object({
  childName: z.string().min(1, "Child's name is required"),
  childAge: z.string().min(1, "Age is required"),
  timeSlot: z.enum(["morning", "afternoon", "fullDay"], {
    required_error: "Please select a time slot",
  }),
});

const formSchema = z.object({
  parentName: z.string().min(1, "Parent name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  children: z.array(childSchema).min(1, "At least one child must be registered"),
  paymentMethod: z.enum(["card", "mpesa"], {
    required_error: "Please select a payment method",
  }),
});

type FormValues = z.infer<typeof formSchema>;

interface ProgramRegistrationFormProps {
  programId: string;
}

const ProgramRegistrationForm: React.FC<ProgramRegistrationFormProps> = ({ programId }) => {
  const navigate = useNavigate();
  const program = getProgram(programId);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      parentName: "",
      email: "",
      phone: "",
      children: [{ childName: "", childAge: "", timeSlot: "fullDay" }],
      paymentMethod: "mpesa",
    },
  });
  
  // Auto-open confirmation dialog when form is valid
  useEffect(() => {
    const subscription = form.watch(() => {
      if (form.formState.isValid) {
        // Don't auto-submit, wait for button click
      }
    });
    return () => subscription.unsubscribe();
  }, [form]);

  // Calculate total amount based on selected time slots
  const calculateTotal = (data: FormValues) => {
    if (!program) return 0;
    
    return data.children.reduce((total, child) => {
      switch(child.timeSlot) {
        case 'morning':
          return total + program.rates.halfDayMorning;
        case 'afternoon':
          return total + program.rates.halfDayAfternoon;
        case 'fullDay':
          return total + program.rates.fullDay;
        default:
          return total;
      }
    }, 0);
  };

  const onSubmit = (data: FormValues) => {
    // Open the confirmation dialog directly
    setIsConfirmDialogOpen(true);
  };

  const handleConfirmRegistration = () => {
    try {
      const formData = form.getValues();
      const totalAmount = calculateTotal(formData);
      
      const children = formData.children.map(child => ({
        childName: child.childName,
        childAge: child.childAge,
        timeSlot: child.timeSlot,
        // Add amount for each child
        amount: child.timeSlot === 'morning' 
          ? program?.rates.halfDayMorning 
          : child.timeSlot === 'afternoon'
            ? program?.rates.halfDayAfternoon
            : program?.rates.fullDay
      }));
      
      const registration = {
        parentName: formData.parentName,
        email: formData.email,
        phone: formData.phone,
        programId,
        children,
        totalAmount,
        paymentMethod: formData.paymentMethod,
        paymentStatus: 'pending' as 'pending' | 'completed' | 'failed'
      };
      
      addRegistration(registration);
      
      toast({
        title: "Registration Successful",
        description: "Your registration has been submitted successfully.",
      });
      
      setIsConfirmDialogOpen(false);
      navigate('/');
    } catch (error: any) {
      toast({
        title: "Registration Failed",
        description: error.message || "An error occurred during registration.",
        variant: "destructive",
      });
    }
  };

  // Add child field
  const addChildField = () => {
    const children = form.getValues().children || [];
    form.setValue('children', [
      ...children,
      { childName: "", childAge: "", timeSlot: "fullDay" }
    ]);
  };

  // Remove child field
  const removeChildField = (index: number) => {
    const children = form.getValues().children || [];
    if (children.length > 1) {
      const updated = children.filter((_, i) => i !== index);
      form.setValue('children', updated);
    }
  };

  if (!program) {
    return <div className="text-center p-8">Program not found</div>;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Register for {program.title}</CardTitle>
          <CardDescription>
            Complete this form to register your child/children for {program.title} ({program.ageRange}).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Parent/Guardian Information</h3>
                
                <FormField
                  control={form.control}
                  name="parentName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Your full name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email Address</FormLabel>
                        <FormControl>
                          <Input placeholder="your.email@example.com" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <Input placeholder="Your phone number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-medium">Children Information</h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addChildField}
                  >
                    Add Another Child
                  </Button>
                </div>
                
                {form.getValues().children.map((child, index) => (
                  <div key={index} className="p-4 border rounded-md">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="font-medium">Child {index + 1}</h4>
                      {form.getValues().children.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeChildField(index)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <FormField
                        control={form.control}
                        name={`children.${index}.childName`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Child's Name</FormLabel>
                            <FormControl>
                              <Input placeholder="Child's full name" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name={`children.${index}.childAge`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Child's Age</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., 8" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <FormField
                      control={form.control}
                      name={`children.${index}.timeSlot`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Time Slot</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select time slot" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="morning">
                                Half Day (Morning) - {program.rates.halfDayMorning} KES
                              </SelectItem>
                              <SelectItem value="afternoon">
                                Half Day (Afternoon) - {program.rates.halfDayAfternoon} KES
                              </SelectItem>
                              <SelectItem value="fullDay">
                                Full Day - {program.rates.fullDay} KES
                              </SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-medium">Payment Information</h3>
                
                <FormField
                  control={form.control}
                  name="paymentMethod"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Payment Method</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select payment method" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="card">Credit/Debit Card</SelectItem>
                          <SelectItem value="mpesa">M-Pesa</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Button type="submit" className="w-full">
                Continue to Payment
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Dialog open={isConfirmDialogOpen} onOpenChange={setIsConfirmDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Confirm Registration</DialogTitle>
            <DialogDescription>
              Please review your registration details before proceeding.
            </DialogDescription>
          </DialogHeader>
          
          {form && (
            <div className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Parent/Guardian Information</h4>
                <div className="bg-gray-50 p-3 rounded-md">
                  <p><span className="font-medium">Name:</span> {form.getValues().parentName}</p>
                  <p><span className="font-medium">Email:</span> {form.getValues().email}</p>
                  <p><span className="font-medium">Phone:</span> {form.getValues().phone}</p>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">Registered Children</h4>
                <div className="space-y-2">
                  {form.getValues().children.map((child, index) => (
                    <div key={index} className="bg-gray-50 p-3 rounded-md">
                      <p><span className="font-medium">Name:</span> {child.childName}</p>
                      <p><span className="font-medium">Age:</span> {child.childAge}</p>
                      <p><span className="font-medium">Time Slot:</span> {
                        child.timeSlot === 'morning' ? 'Half Day (Morning)' :
                        child.timeSlot === 'afternoon' ? 'Half Day (Afternoon)' :
                        'Full Day'
                      }</p>
                      <p><span className="font-medium">Fee:</span> {
                        child.timeSlot === 'morning' ? program.rates.halfDayMorning :
                        child.timeSlot === 'afternoon' ? program.rates.halfDayAfternoon :
                        program.rates.fullDay
                      } KES</p>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="border-t pt-4">
                <div className="flex justify-between items-center">
                  <p className="font-medium">Total Amount:</p>
                  <p className="font-bold text-lg">{calculateTotal(form.getValues())} KES</p>
                </div>
                <p><span className="font-medium">Payment Method:</span> {
                  form.getValues().paymentMethod === 'card' ? 'Credit/Debit Card' : 'M-Pesa'
                }</p>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsConfirmDialogOpen(false)}>
              Back to Edit
            </Button>
            <Button onClick={handleConfirmRegistration}>
              Confirm & Pay
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProgramRegistrationForm;
