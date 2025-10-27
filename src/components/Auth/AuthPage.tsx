import { useState } from 'react';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';
import { Heart } from 'lucide-react';

export default function AuthPage() {
  const [showLogin, setShowLogin] = useState(true);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl flex flex-col lg:flex-row items-center gap-12">
        <div className="flex-1 text-center lg:text-left">
          <div className="flex items-center justify-center lg:justify-start mb-6">
            <div className="bg-blue-600 p-4 rounded-2xl">
              <Heart className="w-12 h-12 text-white" />
            </div>
          </div>
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Your Health,<br />Our Priority
          </h1>
          <p className="text-xl text-gray-600 mb-6">
            Connect with certified healthcare professionals from the comfort of your home.
            Quality medical care is just a click away.
          </p>
          <div className="flex flex-wrap gap-4 justify-center lg:justify-start">
            <div className="bg-white rounded-lg p-4 shadow-md">
              <p className="text-3xl font-bold text-blue-600">24/7</p>
              <p className="text-gray-600">Available</p>
            </div>
            <div className="bg-white rounded-lg p-4 shadow-md">
              <p className="text-3xl font-bold text-green-600">100+</p>
              <p className="text-gray-600">Doctors</p>
            </div>
            <div className="bg-white rounded-lg p-4 shadow-md">
              <p className="text-3xl font-bold text-orange-600">500+</p>
              <p className="text-gray-600">Reviews</p>
            </div>
          </div>
        </div>

        <div className="flex-1 w-full flex justify-center">
          {showLogin ? (
            <LoginForm onToggle={() => setShowLogin(false)} />
          ) : (
            <RegisterForm onToggle={() => setShowLogin(true)} />
          )}
        </div>
      </div>
    </div>
  );
}
