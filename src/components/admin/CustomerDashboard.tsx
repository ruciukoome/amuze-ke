
import React, { useState } from 'react';
import { getCustomers, getFrequentCustomers, sendEmailToCustomer } from '@/services/customerService';
import { Customer } from '@/types/customer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { Users, Mail, Star } from 'lucide-react';

const CustomerDashboard = () => {
  const { toast } = useToast();
  const [emailData, setEmailData] = useState({ subject: '', message: '' });
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const allCustomers = getCustomers();
  const frequentCustomers = getFrequentCustomers();

  const handleSendEmail = async () => {
    if (!selectedCustomer) {
      toast({
        title: "No customer selected",
        description: "Please select a customer first",
        variant: "destructive",
      });
      return;
    }

    if (!emailData.subject || !emailData.message) {
      toast({
        title: "Missing information",
        description: "Please fill in both subject and message",
        variant: "destructive",
      });
      return;
    }

    try {
      await sendEmailToCustomer(
        selectedCustomer.email,
        emailData.subject,
        emailData.message
      );
      
      toast({
        title: "Email sent successfully",
        description: "The email has been sent to the customer",
      });
      
      setEmailData({ subject: '', message: '' });
      setSelectedCustomer(null);
    } catch (error) {
      toast({
        title: "Failed to send email",
        description: "There was an error sending the email",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Total Customers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{allCustomers.length}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5" />
              Frequent Customers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{frequentCustomers.length}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Email Campaign
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={() => {
                if (frequentCustomers.length === 0) {
                  toast({
                    title: "No frequent customers",
                    description: "There are no customers with more than 2 visits",
                    variant: "destructive",
                  });
                  return;
                }
                setSelectedCustomer(frequentCustomers[0]);
              }}
            >
              Email Frequent Customers
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Customer List</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {allCustomers.map(customer => (
              <div 
                key={customer.id}
                className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer"
                onClick={() => setSelectedCustomer(customer)}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-medium">{customer.name}</h3>
                    <p className="text-sm text-gray-500">{customer.email}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">Visits: {customer.totalVisits}</p>
                    <p className="text-xs text-gray-500">
                      Last visit: {new Date(customer.lastVisit).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {selectedCustomer && (
        <Card>
          <CardHeader>
            <CardTitle>Send Email to {selectedCustomer.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Subject</label>
                <Input
                  value={emailData.subject}
                  onChange={(e) => setEmailData(prev => ({ ...prev, subject: e.target.value }))}
                  placeholder="Email subject"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Message</label>
                <Textarea
                  value={emailData.message}
                  onChange={(e) => setEmailData(prev => ({ ...prev, message: e.target.value }))}
                  placeholder="Email message"
                  rows={4}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setSelectedCustomer(null)}>
                  Cancel
                </Button>
                <Button onClick={handleSendEmail}>
                  Send Email
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default CustomerDashboard;
