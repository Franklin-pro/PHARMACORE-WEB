import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Lock, Eye, EyeOff, Shield, CheckCircle, ArrowRight, KeyRound, Sparkles } from 'lucide-react';
import { authService } from '../services/auth.service';
import { toast } from 'sonner';

export const ChangePassword = () => {
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });
  const [loading, setLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [requirements, setRequirements] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    special: false
  });
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (name === 'newPassword') {
      checkPasswordStrength(value);
      checkRequirements(value);
    }
  };

  const checkPasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength += 20;
    if (/[A-Z]/.test(password)) strength += 20;
    if (/[a-z]/.test(password)) strength += 20;
    if (/\d/.test(password)) strength += 20;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength += 20;
    setPasswordStrength(strength);
  };

  const checkRequirements = (password) => {
    setRequirements({
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /\d/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    });
  };

  const getStrengthColor = (strength) => {
    if (strength <= 40) return 'bg-red-500';
    if (strength <= 60) return 'bg-orange-500';
    if (strength <= 80) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getStrengthText = (strength) => {
    if (strength <= 40) return 'Weak';
    if (strength <= 60) return 'Fair';
    if (strength <= 80) return 'Good';
    return 'Strong';
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.newPassword !== formData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    const allRequirementsMet = Object.values(requirements).every(req => req);
    if (!allRequirementsMet) {
      toast.error('Please meet all password requirements');
      return;
    }

    setLoading(true);
    try {
      // Get user info from localStorage
      const passwordChangeUser = JSON.parse(localStorage.getItem('passwordChangeUser') || '{}');
      
      await authService.changePassword({
        email: passwordChangeUser.email,
        old_password: formData.currentPassword,
        new_password: formData.newPassword,
        confirm_password: formData.confirmPassword
      });

      toast.success('Password changed successfully! Security is now enhanced.', {
        icon: <Sparkles className="w-5 h-5 text-green-500" />
      });
      
      setTimeout(() => {
        localStorage.removeItem('passwordChangeUser');
        localStorage.clear();
        navigate('/login', { replace: true });
      }, 1500);
    } catch (error) {
      console.error('Password change error:', error);
      const errorMessage = error.response?.data?.message || 'Failed to change password. Please check your current password.';
      toast.error(errorMessage, {
        icon: <Shield className="w-5 h-5 text-red-500" />
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Left Panel - Security Info */}
      <div className="md:w-1/2 p-8 md:p-12 lg:p-16 flex flex-col justify-center">
        <div className="max-w-lg mx-auto w-full">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Shield className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">PharmaCare</h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">Security Center</p>
            </div>
          </div>

          <div className="mb-12">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Enhance Your
              <span className="block text-primary">Account Security</span>
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
              For your protection, please update your password to meet our latest security standards.
            </p>
          </div>

          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <Shield className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">Enterprise Security</h3>
                <p className="text-gray-600 dark:text-gray-400">256-bit encryption and HIPAA compliance</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <KeyRound className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">Password Protection</h3>
                <p className="text-gray-600 dark:text-gray-400">Secure your pharmacy data with strong credentials</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                <CheckCircle className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">Compliance Ready</h3>
                <p className="text-gray-600 dark:text-gray-400">Meet industry standards for data protection</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Password Change Form */}
      <div className="md:w-1/2 flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-md">
          <Card className="border-0 shadow-xl rounded-2xl overflow-hidden backdrop-blur-sm bg-white/95 dark:bg-gray-800/95">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-blue-500 to-indigo-500"></div>
            
            <CardHeader className="pb-6">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-primary/10 rounded-xl mb-4">
                  <Lock className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">
                  Update Password
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400 mt-2">
                  Secure your account with a new, stronger password
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="pt-2">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Current Password */}
                <div className="space-y-2">
                  <Label htmlFor="currentPassword" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    <div className="flex items-center gap-2">
                      <KeyRound className="w-4 h-4" />
                      Current Password
                    </div>
                  </Label>
                  <div className="relative">
                    <Input
                      id="currentPassword"
                      name="currentPassword"
                      type={showPasswords.current ? 'text' : 'password'}
                      value={formData.currentPassword}
                      onChange={handleChange}
                      placeholder="Enter your current password"
                      required
                      disabled={loading}
                      className="pl-10 h-12 rounded-lg border-gray-300 dark:border-gray-600"
                    />
                    <KeyRound className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => togglePasswordVisibility('current')}
                      disabled={loading}
                    >
                      {showPasswords.current ? (
                        <EyeOff className="h-4 w-4 text-gray-400" />
                      ) : (
                        <Eye className="h-4 w-4 text-gray-400" />
                      )}
                    </Button>
                  </div>
                </div>

                {/* New Password with Strength Meter */}
                <div className="space-y-2">
                  <Label htmlFor="newPassword" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    <div className="flex items-center gap-2">
                      <Lock className="w-4 h-4" />
                      New Password
                    </div>
                  </Label>
                  <div className="relative">
                    <Input
                      id="newPassword"
                      name="newPassword"
                      type={showPasswords.new ? 'text' : 'password'}
                      value={formData.newPassword}
                      onChange={handleChange}
                      placeholder="Create a strong new password"
                      required
                      disabled={loading}
                      className="pl-10 h-12 rounded-lg border-gray-300 dark:border-gray-600"
                    />
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => togglePasswordVisibility('new')}
                      disabled={loading}
                    >
                      {showPasswords.new ? (
                        <EyeOff className="h-4 w-4 text-gray-400" />
                      ) : (
                        <Eye className="h-4 w-4 text-gray-400" />
                      )}
                    </Button>
                  </div>
                  
                  {/* Password Strength Meter */}
                  {formData.newPassword && (
                    <div className="space-y-2 mt-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                          Password Strength
                        </span>
                        <span className={`text-xs font-bold ${
                          passwordStrength <= 40 ? 'text-red-600' :
                          passwordStrength <= 60 ? 'text-orange-600' :
                          passwordStrength <= 80 ? 'text-yellow-600' : 'text-green-600'
                        }`}>
                          {getStrengthText(passwordStrength)}
                        </span>
                      </div>
                      <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${getStrengthColor(passwordStrength)} transition-all duration-300`}
                          style={{ width: `${passwordStrength}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Confirm Password */}
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    <div className="flex items-center gap-2">
                      <Lock className="w-4 h-4" />
                      Confirm New Password
                    </div>
                  </Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showPasswords.confirm ? 'text' : 'password'}
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Confirm your new password"
                      required
                      disabled={loading}
                      className="pl-10 h-12 rounded-lg border-gray-300 dark:border-gray-600"
                    />
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => togglePasswordVisibility('confirm')}
                      disabled={loading}
                    >
                      {showPasswords.confirm ? (
                        <EyeOff className="h-4 w-4 text-gray-400" />
                      ) : (
                        <Eye className="h-4 w-4 text-gray-400" />
                      )}
                    </Button>
                  </div>
                </div>

                {/* Password Requirements */}
                <div className="space-y-3 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-primary" />
                    Password Requirements
                  </h4>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-4 h-4 rounded-full flex items-center justify-center ${
                        requirements.length ? 'bg-green-100 dark:bg-green-900/30' : 'bg-gray-100 dark:bg-gray-700'
                      }`}>
                        {requirements.length ? (
                          <CheckCircle className="w-3 h-3 text-green-600 dark:text-green-400" />
                        ) : null}
                      </div>
                      <span className={`text-sm ${
                        requirements.length 
                          ? 'text-green-700 dark:text-green-400' 
                          : 'text-gray-600 dark:text-gray-400'
                      }`}>
                        At least 8 characters long
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <div className={`w-4 h-4 rounded-full flex items-center justify-center ${
                        requirements.uppercase ? 'bg-green-100 dark:bg-green-900/30' : 'bg-gray-100 dark:bg-gray-700'
                      }`}>
                        {requirements.uppercase ? (
                          <CheckCircle className="w-3 h-3 text-green-600 dark:text-green-400" />
                        ) : null}
                      </div>
                      <span className={`text-sm ${
                        requirements.uppercase 
                          ? 'text-green-700 dark:text-green-400' 
                          : 'text-gray-600 dark:text-gray-400'
                      }`}>
                        Contains uppercase letter (A-Z)
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <div className={`w-4 h-4 rounded-full flex items-center justify-center ${
                        requirements.lowercase ? 'bg-green-100 dark:bg-green-900/30' : 'bg-gray-100 dark:bg-gray-700'
                      }`}>
                        {requirements.lowercase ? (
                          <CheckCircle className="w-3 h-3 text-green-600 dark:text-green-400" />
                        ) : null}
                      </div>
                      <span className={`text-sm ${
                        requirements.lowercase 
                          ? 'text-green-700 dark:text-green-400' 
                          : 'text-gray-600 dark:text-gray-400'
                      }`}>
                        Contains lowercase letter (a-z)
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <div className={`w-4 h-4 rounded-full flex items-center justify-center ${
                        requirements.number ? 'bg-green-100 dark:bg-green-900/30' : 'bg-gray-100 dark:bg-gray-700'
                      }`}>
                        {requirements.number ? (
                          <CheckCircle className="w-3 h-3 text-green-600 dark:text-green-400" />
                        ) : null}
                      </div>
                      <span className={`text-sm ${
                        requirements.number 
                          ? 'text-green-700 dark:text-green-400' 
                          : 'text-gray-600 dark:text-gray-400'
                      }`}>
                        Contains at least one number (0-9)
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <div className={`w-4 h-4 rounded-full flex items-center justify-center ${
                        requirements.special ? 'bg-green-100 dark:bg-green-900/30' : 'bg-gray-100 dark:bg-gray-700'
                      }`}>
                        {requirements.special ? (
                          <CheckCircle className="w-3 h-3 text-green-600 dark:text-green-400" />
                        ) : null}
                      </div>
                      <span className={`text-sm ${
                        requirements.special 
                          ? 'text-green-700 dark:text-green-400' 
                          : 'text-gray-600 dark:text-gray-400'
                      }`}>
                        Contains special character (!@#$%^&*)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  className="w-full h-12 text-lg font-semibold rounded-lg bg-green-600 hover:bg-green-700 transition-all duration-200 shadow-lg hover:shadow-xl"
                  disabled={loading || passwordStrength < 80}
                >
                  {loading ? (
                    <div className="flex items-center justify-center">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Updating Security...
                    </div>
                  ) : (
                    <>
                      Update Password
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>

                {/* Security Note */}
                <div className="text-center pt-4">
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    After updating your password, you'll be logged out for security reasons.
                    You'll need to log in again with your new password.
                  </p>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};