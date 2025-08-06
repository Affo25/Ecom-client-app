'use client'

import { 
  CheckCircleIcon, 
  TruckIcon, 
  ShieldCheckIcon,
  HeartIcon,
  UsersIcon,
  GlobeAltIcon
} from '@heroicons/react/24/outline'

export default function AboutPage() {
  const features = [
    {
      icon: <CheckCircleIcon className="h-8 w-8 text-blue-600" />,
      title: 'Quality Guaranteed',
      description: 'We ensure every product meets our high standards of quality and craftsmanship.'
    },
    {
      icon: <TruckIcon className="h-8 w-8 text-green-600" />,
      title: 'Fast Delivery',
      description: 'Quick and reliable delivery to your doorstep with real-time tracking.'
    },
    {
      icon: <ShieldCheckIcon className="h-8 w-8 text-purple-600" />,
      title: 'Secure Shopping',
      description: 'Your data and transactions are protected with enterprise-grade security.'
    },
    {
      icon: <HeartIcon className="h-8 w-8 text-red-600" />,
      title: 'Customer First',
      description: 'Our dedicated support team is here to help you every step of the way.'
    },
    {
      icon: <UsersIcon className="h-8 w-8 text-indigo-600" />,
      title: 'Community',
      description: 'Join thousands of happy customers who trust StyleHub for their fashion needs.'
    },
    {
      icon: <GlobeAltIcon className="h-8 w-8 text-teal-600" />,
      title: 'Global Reach',
      description: 'Serving customers worldwide with localized experiences and support.'
    }
  ]

  const stats = [
    { number: '50K+', label: 'Happy Customers' },
    { number: '10K+', label: 'Products Sold' },
    { number: '99%', label: 'Customer Satisfaction' },
    { number: '24/7', label: 'Support Available' }
  ]

  const team = [
    {
      name: 'Sarah Johnson',
      role: 'Founder & CEO',
      image: '/api/placeholder/300/300',
      description: 'Fashion industry veteran with 15+ years experience'
    },
    {
      name: 'Michael Chen',
      role: 'Head of Design',
      image: '/api/placeholder/300/300',
      description: 'Award-winning designer specializing in contemporary fashion'
    },
    {
      name: 'Emily Rodriguez',
      role: 'Customer Experience',
      image: '/api/placeholder/300/300',
      description: 'Dedicated to ensuring every customer has an amazing experience'
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">About StyleHub</h1>
            <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto">
              Your ultimate destination for fashion and style. We're passionate about helping you express your unique personality through clothing.
            </p>
            <div className="flex justify-center">
              <div className="bg-white bg-opacity-20 rounded-full px-8 py-4">
                <p className="text-lg font-medium">Established 2020 • Serving Fashion Lovers Worldwide</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mission Section */}
      <div className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Mission</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              To make fashion accessible, sustainable, and enjoyable for everyone. We believe that great style shouldn't come at the cost of quality or ethics.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <HeartIcon className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Passion for Fashion</h3>
              <p className="text-gray-600">
                We live and breathe fashion, constantly curating the latest trends and timeless pieces.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircleIcon className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Quality Promise</h3>
              <p className="text-gray-600">
                Every item is carefully selected and tested to ensure it meets our high standards.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <UsersIcon className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Customer Focus</h3>
              <p className="text-gray-600">
                Your satisfaction is our priority. We're here to help you find exactly what you're looking for.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="py-16 bg-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">StyleHub by Numbers</h2>
            <p className="text-xl text-gray-600">
              Here's what we've achieved together with our amazing community
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl md:text-5xl font-bold text-blue-600 mb-2">
                  {stat.number}
                </div>
                <div className="text-gray-600 font-medium">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Choose StyleHub?</h2>
            <p className="text-xl text-gray-600">
              We're committed to providing the best shopping experience possible
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center p-6 rounded-lg hover:shadow-lg transition-shadow">
                <div className="flex justify-center mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Team Section */}
      <div className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Meet Our Team</h2>
            <p className="text-xl text-gray-600">
              The passionate people behind StyleHub
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {team.map((member, index) => (
              <div key={index} className="text-center bg-white p-6 rounded-lg shadow-md">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-32 h-32 rounded-full mx-auto mb-4 object-cover"
                  onError={(e) => {
                    e.target.src = '/api/placeholder/300/300'
                  }}
                />
                <h3 className="text-xl font-semibold text-gray-900 mb-1">
                  {member.name}
                </h3>
                <p className="text-blue-600 font-medium mb-2">
                  {member.role}
                </p>
                <p className="text-gray-600">
                  {member.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-16 bg-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Start Shopping?</h2>
          <p className="text-xl mb-8">
            Join thousands of fashion lovers who trust StyleHub for their wardrobe needs
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/products"
              className="bg-white text-blue-600 px-8 py-3 rounded-lg font-medium hover:bg-gray-100 transition-colors"
            >
              Shop Now
            </a>
            <a
              href="/contact"
              className="bg-transparent border-2 border-white text-white px-8 py-3 rounded-lg font-medium hover:bg-white hover:text-blue-600 transition-colors"
            >
              Get in Touch
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}