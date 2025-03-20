
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/use-toast";
import { addRegistration, getProgram, saveToLocalStorage } from '@/services/dataService';
import { ArrowLeft, CreditCard, Phone } from 'lucide-react';

// Define the valid time slot and payment method types
type TimeSlotType = 'morning' | 'afternoon' | 'fullDay';
type PaymentMethodType = 'mpesa' | 'card';

const ProgramRegistration = () => {
  const { toast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const queryParams = new URLSearchParams(location.search);
  
  const programId = queryParams.get('programId');
  const timeSlotParam = queryParams.get('timeSlot') || 'fullDay';
  // Ensure timeSlot is one of the valid options
  const timeSlot: TimeSlotType = (
    timeSlotParam === 'morning' || 
    timeSlotParam === 'afternoon' || 
    timeSlotParam === 'fullDay'
  ) ? timeSlotParam : 'fullDay';
  
  const [program, setProgram] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('mpesa');
  const [paymentStatus, setPaymentStatus] = useState('pending');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    parentName: '',
    email: '',
    phone: '',
    childName: '',
    childAge: '',
  });
  
  // Card details state
  const [cardDetails, setCardDetails] = useState({
    cardNumber: '',
    cardholderName: '',
    expiryDate: '',
    cvv: '',
  });
  
  useEffect(() => {
    const fetchProgramDetails = () => {
      if (programId) {
        const programData = getProgram(programId);
        if (programData) {
          setProgram(programData);
        } else {
          toast({
            title: "Program not found",
            description: "The selected program could not be found.",
            variant: "destructive",
          });
          navigate('/');
        }
      } else {
        navigate('/');
      }
      setIsLoading(false);
    };
    
    fetchProgramDetails();
  }, [programId, navigate, toast]);
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };
  
  const handleCardInputChange = (e) => {
    const { name, value } = e.target;
    setCardDetails({
      ...cardDetails,
      [name]: value,
    });
  };
  
  const calculateAmount = () => {
    if (!program || !program.rates) return 0;
    
    switch (timeSlot) {
      case 'morning':
        return program.rates.halfDayMorning;
      case 'afternoon':
        return program.rates.halfDayAfternoon;
      case 'fullDay':
      default:
        return program.rates.fullDay;
    }
  };
  
  const getTimeSlotText = () => {
    switch (timeSlot) {
      case 'morning':
        return 'Morning (9am - 12:30pm)';
      case 'afternoon':
        return 'Afternoon (12pm - 3pm)';
      case 'fullDay':
      default:
        return 'Full Day (9am - 3pm)';
    }
  };
  
  const handlePaymentMethodChange = (value: string) => {
    // Ensure value is one of the valid payment methods
    if (value === 'mpesa' || value === 'card') {
      setPaymentMethod(value);
    }
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // Validate form
      if (!formData.parentName || !formData.email || !formData.phone || !formData.childName || !formData.childAge) {
        toast({
          title: "Missing information",
          description: "Please fill in all the required fields.",
          variant: "destructive",
        });
        setIsSubmitting(false);
        return;
      }
      
      // Validate card details if paying by card
      if (paymentMethod === 'card') {
        if (!cardDetails.cardNumber || !cardDetails.cardholderName || !cardDetails.expiryDate || !cardDetails.cvv) {
          toast({
            title: "Missing card information",
            description: "Please fill in all the card details.",
            variant: "destructive",
          });
          setIsSubmitting(false);
          return;
        }
      }
      
      // For demo purposes, we'll simulate payment success
      setTimeout(() => {
        try {
          // Create registration
          const registration = addRegistration({
            parentName: formData.parentName,
            email: formData.email,
            phone: formData.phone,
            childName: formData.childName,
            childAge: formData.childAge,
            programId: programId,
            timeSlot: timeSlot,
            paymentMethod: paymentMethod,
            paymentStatus: 'completed', // In a real app, this would be set after payment confirmation
          });
          
          saveToLocalStorage();
          
          toast({
            title: "Registration Successful!",
            description: `Thank you for registering for the ${program.title} program. ${paymentMethod === 'mpesa' ? 'Check your phone for M-Pesa payment prompt.' : 'Your payment has been processed.'}`,
            variant: "default",
          });
          
          // Redirect to home page
          setTimeout(() => {
            navigate('/');
          }, 3000);
        } catch (error) {
          if (error.message.includes('phone number is already registered')) {
            toast({
              title: "Registration Failed",
              description: error.message,
              variant: "destructive",
            });
          } else {
            toast({
              title: "Registration Failed",
              description: "There was an error during registration. Please try again.",
              variant: "destructive",
            });
          }
        } finally {
          setIsSubmitting(false);
        }
      }, 2000);
    } catch (error) {
      console.error('Error during registration:', error);
      toast({
        title: "Registration Failed",
        description: "There was an error during registration. Please try again.",
        variant: "destructive",
      });
      setIsSubmitting(false);
    }
  };
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-forest-600"></div>
      </div>
    );
  }
  
  if (!program) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Program Not Found</h2>
          <p className="text-gray-600 mb-6">The program you are looking for could not be found.</p>
          <Button onClick={() => navigate('/')}>Return to Home</Button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto max-w-4xl">
        <Button 
          variant="ghost" 
          className="mb-6" 
          onClick={() => navigate('/')}
        >
          <ArrowLeft size={18} className="mr-2" />
          Back to Home
        </Button>
        
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="px-6 py-8 border-b">
            <h1 className="text-3xl font-bold text-gray-900">Program Registration</h1>
            <div className="mt-2 flex items-center">
              <div className={`w-3 h-3 rounded-full ${program.colorAccent === 'accent-forest' ? 'bg-forest-500' : program.colorAccent === 'accent-earth' ? 'bg-earth-500' : 'bg-sky-500'} mr-2`}></div>
              <p className="text-xl font-medium text-gray-700">{program.title}</p>
              <span className="mx-2 text-gray-400">•</span>
              <p className="text-gray-600">{program.ageRange}</p>
            </div>
          </div>
          
          <div className="p-6">
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Registration Details</h2>
              
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="flex flex-wrap justify-between">
                  <div className="mb-4">
                    <p className="text-sm text-gray-500">Program</p>
                    <p className="font-medium">{program.title}</p>
                  </div>
                  <div className="mb-4">
                    <p className="text-sm text-gray-500">Time Slot</p>
                    <p className="font-medium">{getTimeSlotText()}</p>
                  </div>
                  <div className="mb-4">
                    <p className="text-sm text-gray-500">Amount</p>
                    <p className="font-medium text-forest-600">KSh {calculateAmount()}</p>
                  </div>
                </div>
              </div>
              
              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <Label htmlFor="parentName">Parent/Guardian Name</Label>
                    <Input 
                      id="parentName" 
                      name="parentName" 
                      value={formData.parentName} 
                      onChange={handleInputChange} 
                      placeholder="Enter your full name" 
                      required 
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="email">Email Address</Label>
                    <Input 
                      id="email" 
                      name="email" 
                      type="email" 
                      value={formData.email} 
                      onChange={handleInputChange} 
                      placeholder="yourname@example.com" 
                      required 
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                        <Phone size={16} className="text-gray-400" />
                      </div>
                      <Input 
                        id="phone" 
                        name="phone" 
                        type="tel" 
                        value={formData.phone} 
                        onChange={handleInputChange} 
                        placeholder="e.g., 0712345678" 
                        className="pl-10" 
                        required 
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">This will be used for M-Pesa payments (if selected)</p>
                  </div>
                  
                  <div>
                    <Label htmlFor="childName">Child's Name</Label>
                    <Input 
                      id="childName" 
                      name="childName" 
                      value={formData.childName} 
                      onChange={handleInputChange} 
                      placeholder="Enter child's full name" 
                      required 
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="childAge">Child's Age</Label>
                    <Input 
                      id="childAge" 
                      name="childAge" 
                      type="number" 
                      min="5" 
                      max="15" 
                      value={formData.childAge} 
                      onChange={handleInputChange} 
                      placeholder="e.g., 8" 
                      required 
                    />
                  </div>
                </div>
                
                <div className="border-t pt-6 mt-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Payment Method</h3>
                  
                  <RadioGroup 
                    defaultValue="mpesa" 
                    value={paymentMethod} 
                    onValueChange={handlePaymentMethodChange} 
                    className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6"
                  >
                    <div>
                      <Label 
                        htmlFor="mpesa-option" 
                        className={`border rounded-lg p-4 flex items-start cursor-pointer ${paymentMethod === 'mpesa' ? 'border-forest-500 bg-forest-50' : 'border-gray-200'}`}
                      >
                        <RadioGroupItem id="mpesa-option" value="mpesa" className="mt-1" />
                        <div className="ml-3">
                          <h4 className="font-medium text-gray-900">M-Pesa</h4>
                          <p className="text-sm text-gray-500">Pay using M-Pesa, till number: 5003075</p>
                        </div>
                      </Label>
                    </div>
                    
                    <div>
                      <Label 
                        htmlFor="card-option" 
                        className={`border rounded-lg p-4 flex items-start cursor-pointer ${paymentMethod === 'card' ? 'border-forest-500 bg-forest-50' : 'border-gray-200'}`}
                      >
                        <RadioGroupItem id="card-option" value="card" className="mt-1" />
                        <div className="ml-3">
                          <h4 className="font-medium text-gray-900">Credit/Debit Card</h4>
                          <p className="text-sm text-gray-500">Pay with your credit or debit card</p>
                        </div>
                      </Label>
                    </div>
                  </RadioGroup>
                  
                  {paymentMethod === 'card' && (
                    <div className="mb-6 border rounded-lg p-6 bg-gray-50">
                      <h4 className="font-medium text-gray-900 mb-4 flex items-center">
                        <CreditCard size={18} className="mr-2" />
                        Card Details
                      </h4>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="md:col-span-2">
                          <Label htmlFor="cardNumber">Card Number</Label>
                          <Input 
                            id="cardNumber" 
                            name="cardNumber" 
                            value={cardDetails.cardNumber} 
                            onChange={handleCardInputChange} 
                            placeholder="1234 5678 9012 3456" 
                          />
                        </div>
                        
                        <div className="md:col-span-2">
                          <Label htmlFor="cardholderName">Cardholder Name</Label>
                          <Input 
                            id="cardholderName" 
                            name="cardholderName" 
                            value={cardDetails.cardholderName} 
                            onChange={handleCardInputChange} 
                            placeholder="John Doe" 
                          />
                        </div>
                        
                        <div>
                          <Label htmlFor="expiryDate">Expiry Date</Label>
                          <Input 
                            id="expiryDate" 
                            name="expiryDate" 
                            value={cardDetails.expiryDate} 
                            onChange={handleCardInputChange} 
                            placeholder="MM/YY" 
                          />
                        </div>
                        
                        <div>
                          <Label htmlFor="cvv">CVV</Label>
                          <Input 
                            id="cvv" 
                            name="cvv" 
                            value={cardDetails.cvv} 
                            onChange={handleCardInputChange} 
                            placeholder="123" 
                          />
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex flex-col md:flex-row justify-between items-center pt-6 border-t">
                    <div className="mb-4 md:mb-0">
                      <p className="text-gray-600">Total Amount:</p>
                      <p className="text-2xl font-bold text-forest-600">KSh {calculateAmount()}</p>
                    </div>
                    
                    <Button 
                      type="submit" 
                      className="w-full md:w-auto px-8"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <div className="h-5 w-5 border-t-2 border-b-2 border-white rounded-full animate-spin mr-2"></div>
                          Processing...
                        </>
                      ) : (
                        `Complete Registration ${paymentMethod === 'mpesa' ? 'with M-Pesa' : 'with Card'}`
                      )}
                    </Button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgramRegistration;
