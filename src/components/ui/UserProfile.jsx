import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { userService } from '../../services/user.service';
import { useAuth } from '../../hooks/useAuth';
import { User, Mail, Calendar, Shield } from 'lucide-react';
import { toast } from 'sonner';

export const UserProfile = ({ showPasswordChange = false }) => {
  const { user: authUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    userId: '',
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const response = await userService.getProfile();
      setProfile(response.data);
    } catch (error) {
      console.error('Failed to load profile:', error);
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    try {
      await userService.changePassword(passwordForm.userId, passwordForm.newPassword);
      toast.success('Password changed successfully');
      setShowChangePassword(false);
      setPasswordForm({ userId: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      toast.error('Failed to change password');
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center">Loading profile...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5" />
          User Profile
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {profile && (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-sm text-muted-foreground">Name</Label>
                <div className="font-medium">{profile.name}</div>
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">Role</Label>
                <div>
                  <Badge variant="secondary">{profile.role}</Badge>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-sm text-muted-foreground flex items-center gap-1">
                  <Mail className="h-4 w-4" />
                  Email
                </Label>
                <div className="font-medium">{profile.email}</div>
              </div>
              <div>
                <Label className="text-sm text-muted-foreground flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  Member Since
                </Label>
                <div className="font-medium">
                  {new Date(profile.created_at).toLocaleDateString()}
                </div>
              </div>
              <div>
                <Label className="text-sm text-muted-foreground flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  Pharmacy Name
                </Label>
                <div className="font-medium">
                  {profile.pharmacy_name}
                </div>
              </div>
              <div>
              <Label className="text-sm text-muted-foreground flex items-center gap-1">
                <Shield className="h-4 w-4" />
                Status
              </Label>
              <div>
                <Badge variant={profile.is_active ? 'success' : 'destructive'}>
                  {profile.is_active ? 'Active' : 'Inactive'}
                </Badge>
              </div>
            </div>
            </div>

            {showPasswordChange && (
              <div className="pt-4 border-t">
                {!showChangePassword ? (
                  <Button 
                    variant="outline" 
                    onClick={() => setShowChangePassword(true)}
                  >
                    Change Password
                  </Button>
                ) : (
                  <form onSubmit={handlePasswordChange} className="space-y-4">
                    <div>
                      <Label>User ID</Label>
                      <Input
                        value={passwordForm.userId}
                        onChange={(e) => setPasswordForm({...passwordForm, userId: e.target.value})}
                        placeholder="Enter user ID"
                        required
                      />
                    </div>
                    <div>
                      <Label>New Password</Label>
                      <Input
                        type="password"
                        value={passwordForm.newPassword}
                        onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                        placeholder="Enter new password"
                        required
                      />
                    </div>
                    <div>
                      <Label>Confirm Password</Label>
                      <Input
                        type="password"
                        value={passwordForm.confirmPassword}
                        onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                        placeholder="Confirm new password"
                        required
                      />
                    </div>
                    <div className="flex space-x-2">
                      <Button type="submit">Change Password</Button>
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => setShowChangePassword(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
};