import { Star } from "lucide-react";

// Reusable Testimonials Component
const TestimonialsSection = () => {
  const testimonials = [
    {
      name: "Dr. Sarah Johnson",
      role: "CEO, City Pharmacy",
      content: "PharmaLinkr has revolutionized our operations. The inventory management system alone saved us 30% in waste reduction.",
      rating: 5,
      image: "👩‍⚕️"
    },
    {
      name: "John Mbeki",
      role: "Pharmacy Manager, HealthPlus",
      content: "The analytics dashboard gives us real-time insights we never had before. Game-changer for our business.",
      rating: 5,
      image: "👨‍⚕️"
    },
    {
      name: "Dr. Amina Diallo",
      role: "Owner, MedCare Pharmacy",
      content: "Excellent support team and the platform just works. Our efficiency has improved dramatically.",
      rating: 5,
      image: "👩‍🔬"
    }
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2ba044]/10 border border-[#2ba044]/20 mb-4">
            <Star className="w-4 h-4 text-[#2ba044]" />
            <span className="text-sm font-medium text-[#2ba044]">Testimonials</span>
          </div>
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            Trusted by Pharmacy Professionals
          </h2>
          <p className="text-lg text-gray-600">
            See what our customers have to say about their experience with PharmaLinkr
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-6 shadow-md hover:shadow-xl transition-all">
              <div className="flex gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-gray-700 leading-relaxed mb-6 italic">"{testimonial.content}"</p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#2ba044] to-[#2B7A78] flex items-center justify-center text-2xl">
                  {testimonial.image}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{testimonial.name}</p>
                  <p className="text-sm text-gray-500">{testimonial.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
export default TestimonialsSection;