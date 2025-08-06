import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../store';
import { sendOTP, verifyOTP } from '../store/authSlice';
import { fetchCountries } from '../utils';
import { Country } from '../types';
import { loginSchema, otpSchema, LoginFormData, OTPFormData } from '../utils/validation';
import { Moon, Sun, Loader2, ChevronDown, CheckCircle, XCircle } from 'lucide-react';
import { toggleTheme } from '../store/themeSlice';

const LoginPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading, error } = useSelector((state: RootState) => state.auth);
  const { theme } = useSelector((state: RootState) => state.theme);
  
  const [countries, setCountries] = useState<Country[]>([]);
  const [showOTP, setShowOTP] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [otpSent, setOtpSent] = useState(false);

  const loginForm = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      countryCode: '',
    },
  });

  const otpForm = useForm<OTPFormData>({
    resolver: zodResolver(otpSchema),
    defaultValues: {
      phone: '',
      countryCode: '',
      otp: '',
    },
  });

  useEffect(() => {
    const loadCountries = async () => {
      const countriesData = await fetchCountries();
      setCountries(countriesData);
      if (countriesData.length > 0) {
        setSelectedCountry(countriesData[0]);
        loginForm.setValue('countryCode', countriesData[0].dialCode);
        otpForm.setValue('countryCode', countriesData[0].dialCode);
      }
    };
    loadCountries();
  }, [loginForm, otpForm]);

  const handleSendOTP = async (data: LoginFormData) => {
    try {
      await dispatch(sendOTP({ phone: data.phone, countryCode: data.countryCode })).unwrap();
      setOtpSent(true);
      setShowOTP(true);
      otpForm.setValue('phone', data.phone);
      otpForm.setValue('countryCode', data.countryCode);
    } catch (error) {
      console.error('Failed to send OTP:', error);
    }
  };

  const handleVerifyOTP = async (data: OTPFormData) => {
    try {
      const userData = loginForm.getValues();
      await dispatch(verifyOTP({ ...data, userData })).unwrap();
    } catch (error) {
      console.error('Failed to verify OTP:', error);
    }
  };

  const handleCountrySelect = (country: Country) => {
    setSelectedCountry(country);
    setShowCountryDropdown(false);
    loginForm.setValue('countryCode', country.dialCode);
    otpForm.setValue('countryCode', country.dialCode);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
              Gemini Chat
            </h1>
            <button
              onClick={() => dispatch(toggleTheme())}
              className="p-2 rounded-lg bg-white dark:bg-gray-800 shadow-sm border border-gray-200 dark:border-gray-700"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
            {showOTP ? 'Enter the OTP sent to your phone' : 'Sign in to start chatting with Gemini'}
          </p>
        </div>

        {/* Login Form */}
        {!showOTP && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 sm:p-6 space-y-4">
            <form onSubmit={loginForm.handleSubmit(handleSendOTP)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  {...loginForm.register('name')}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Enter your full name"
                />
                {loginForm.formState.errors.name && (
                  <p className="text-red-500 text-sm mt-1">{loginForm.formState.errors.name.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  {...loginForm.register('email')}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Enter your email"
                />
                {loginForm.formState.errors.email && (
                  <p className="text-red-500 text-sm mt-1">{loginForm.formState.errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Phone Number
                </label>
                <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                  <div className="relative sm:flex-1">
                    <button
                      type="button"
                      onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 flex items-center justify-between"
                    >
                      <span className="truncate">{selectedCountry?.flag} {selectedCountry?.dialCode}</span>
                      <ChevronDown className="w-4 h-4 flex-shrink-0" />
                    </button>
                    {showCountryDropdown && (
                      <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto">
                        {countries.map((country) => (
                          <button
                            key={country.code}
                            type="button"
                            onClick={() => handleCountrySelect(country)}
                            className="w-full px-3 py-2 text-left hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center space-x-2"
                          >
                            <span>{country.flag}</span>
                            <span className="truncate">{country.name}</span>
                            <span className="text-gray-500 flex-shrink-0">{country.dialCode}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <input
                    type="tel"
                    {...loginForm.register('phone')}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent sm:flex-1"
                    placeholder="Phone number"
                  />
                </div>
                {loginForm.formState.errors.phone && (
                  <p className="text-red-500 text-sm mt-1">{loginForm.formState.errors.phone.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full px-4 py-3 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-300 dark:disabled:bg-gray-600 text-white font-medium rounded-lg transition-colors duration-200 flex items-center justify-center"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Sending OTP...
                  </>
                ) : (
                  'Send OTP'
                )}
              </button>
            </form>
          </div>
        )}

        {/* OTP Form */}
        {showOTP && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 sm:p-6 space-y-4">
            <div className="text-center mb-4">
              <div className="flex items-center justify-center mb-2">
                {otpSent ? (
                  <CheckCircle className="w-6 h-6 text-green-500" />
                ) : (
                  <XCircle className="w-6 h-6 text-red-500" />
                )}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {otpSent 
                  ? 'OTP sent successfully!' 
                  : 'Enter the 6-digit code sent to your phone'
                }
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Demo OTP: <span className="font-mono bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">123456</span>
              </p>
            </div>

            <form onSubmit={otpForm.handleSubmit(handleVerifyOTP)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  OTP Code
                </label>
                <input
                  type="text"
                  {...otpForm.register('otp')}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-center text-lg tracking-widest"
                  placeholder="000000"
                  maxLength={6}
                />
                {otpForm.formState.errors.otp && (
                  <p className="text-red-500 text-sm mt-1">{otpForm.formState.errors.otp.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full px-4 py-3 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-300 dark:disabled:bg-gray-600 text-white font-medium rounded-lg transition-colors duration-200 flex items-center justify-center"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  'Verify OTP'
                )}
              </button>

              <button
                type="button"
                onClick={() => setShowOTP(false)}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 font-medium transition-colors duration-200"
              >
                Back to Login
              </button>
            </form>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginPage; 