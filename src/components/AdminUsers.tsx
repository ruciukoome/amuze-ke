
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PlusCircle, Trash2, ShieldAlert } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { 
  getAdminUsers, 
  addAdminUser, 
  deleteAdminUser, 
  saveToLocalStorage 
} from "@/services/dataService";

interface AdminUser {
  id: string;
  username: string;
  password: string;
  createdAt: string;
  isSuperAdmin?: boolean;
}

interface AdminUsersProps {
  currentAdminUsername: string;
}

const AdminUsers: React.FC<AdminUsersProps> = ({ currentAdminUsername }) => {
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>(getAdminUsers());
  const [adminDialogOpen, setAdminDialogOpen] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleNewAdmin = () => {
    setNewUsername('');
    setNewPassword('');
    setConfirmPassword('');
    setError('');
    setAdminDialogOpen(true);
  };

  const handleSaveAdmin = () => {
    if (!newUsername || !newPassword) {
      setError('Username and password are required');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (adminUsers.some(user => user.username === newUsername)) {
      setError('Username already exists');
      return;
    }

    try {
      const newAdmin = addAdminUser(newUsername, newPassword, currentAdminUsername);
      setAdminUsers(getAdminUsers());
      saveToLocalStorage();
      setAdminDialogOpen(false);
      
      toast({
        title: "Success",
        description: `Admin user ${newUsername} created successfully.`,
        duration: 3000,
      });
    } catch (error) {
      console.error('Error adding admin user:', error);
      setError('Failed to add admin user');
    }
  };

  const handleDeleteAdmin = (id: string, username: string) => {
    // Prevent deleting the current admin user
    if (username === currentAdminUsername) {
      toast({
        title: "Cannot Delete",
        description: "You cannot delete your own account.",
        variant: "destructive",
      });
      return;
    }

    // Check if this is the last super admin
    const currentUser = adminUsers.find(user => user.username === currentAdminUsername);
    const userToDelete = adminUsers.find(user => user.id === id);
    
    if (userToDelete?.isSuperAdmin && currentUser?.isSuperAdmin) {
      const superAdminCount = adminUsers.filter(user => user.isSuperAdmin).length;
      if (superAdminCount <= 1) {
        toast({
          title: "Cannot Delete",
          description: "Cannot delete the last super admin account.",
          variant: "destructive",
        });
        return;
      }
    }

    if (window.confirm(`Are you sure you want to delete admin user: ${username}?`)) {
      try {
        const success = deleteAdminUser(id, currentAdminUsername);
        
        if (success) {
          setAdminUsers(getAdminUsers());
          saveToLocalStorage();
          
          toast({
            title: "Success",
            description: `Admin user ${username} deleted successfully.`,
            duration: 3000,
          });
        }
      } catch (error) {
        console.error('Error deleting admin user:', error);
        toast({
          title: "Error",
          description: "Failed to delete admin user.",
          variant: "destructive",
        });
      }
    }
  };

  const isSuperAdmin = adminUsers.find(user => 
    user.username === currentAdminUsername
  )?.isSuperAdmin;

  return (
    <div className="p-4 border rounded-md">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold">Admin User Management</h3>
        {isSuperAdmin && (
          <Button onClick={handleNewAdmin} size="sm">
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Admin
          </Button>
        )}
      </div>
      
      <ScrollArea className="h-[300px] rounded-md border p-4">
        <div className="space-y-4">
          {adminUsers.length === 0 ? (
            <p className="text-center text-gray-500 py-4">No admin users found</p>
          ) : (
            adminUsers.map((admin) => (
              <div key={admin.id} className="p-4 border rounded-md">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{admin.username}</h4>
                      {admin.isSuperAdmin && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-800">
                          <ShieldAlert className="h-3 w-3 mr-1" />
                          Super Admin
                        </span>
                      )}
                      {admin.username === currentAdminUsername && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                          You
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600">
                      Created: {new Date(admin.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  {isSuperAdmin && admin.username !== currentAdminUsername && (
                    <Button 
                      variant="destructive" 
                      size="sm" 
                      onClick={() => handleDeleteAdmin(admin.id, admin.username)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>

      <Dialog open={adminDialogOpen} onOpenChange={setAdminDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Admin User</DialogTitle>
            <DialogDescription>
              Create credentials for a new admin user
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            {error && (
              <div className="px-3 py-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
                {error}
              </div>
            )}
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="username" className="text-right">
                Username
              </Label>
              <Input
                id="username"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                className="col-span-3"
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="password" className="text-right">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="col-span-3"
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="confirmPassword" className="text-right">
                Confirm Password
              </Label>
              <Input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="col-span-3"
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setAdminDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveAdmin}>
              Save Admin
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminUsers;
