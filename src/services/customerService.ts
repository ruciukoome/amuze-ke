
import { Customer, CustomerVisit } from '@/types/customer';
import { v4 as uuidv4 } from 'uuid';

// Get all customers
export const getCustomers = (): Customer[] => {
  const customers = localStorage.getItem('customers');
  return customers ? JSON.parse(customers) : [];
};

// Get frequent customers (more than 2 visits)
export const getFrequentCustomers = (): Customer[] => {
  const customers = getCustomers();
  return customers.filter(customer => customer.totalVisits > 2);
};

// Add new customer visit
export const addCustomerVisit = (
  name: string,
  email: string,
  phone: string,
  programId: string,
  programName: string
): Customer => {
  const customers = getCustomers();
  const now = new Date().toISOString();
  
  // Check if customer exists
  let customer = customers.find(c => c.email === email);
  
  const visit: CustomerVisit = {
    id: uuidv4(),
    customerId: customer?.id || uuidv4(),
    date: now,
    programId,
    programName
  };

  if (customer) {
    // Update existing customer
    customer.lastVisit = now;
    customer.totalVisits++;
    customer.visitHistory.push(visit);
    customer.phone = phone; // Update phone in case it changed
  } else {
    // Create new customer
    customer = {
      id: visit.customerId,
      name,
      email,
      phone,
      firstVisit: now,
      lastVisit: now,
      totalVisits: 1,
      visitHistory: [visit]
    };
    customers.push(customer);
  }

  localStorage.setItem('customers', JSON.stringify(customers));
  return customer;
};

// Send email to customer (demo function)
export const sendEmailToCustomer = async (
  customerEmail: string,
  subject: string,
  message: string
): Promise<boolean> => {
  // In a real app, this would connect to an email service
  console.log(`Sending email to ${customerEmail}:`, { subject, message });
  
  // Store email in local storage for demo
  const emails = JSON.parse(localStorage.getItem('sentEmails') || '[]');
  emails.push({
    id: uuidv4(),
    to: customerEmail,
    subject,
    message,
    sentAt: new Date().toISOString()
  });
  localStorage.setItem('sentEmails', JSON.stringify(emails));
  
  return true;
};
