
import React from "react";
import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    name: "Anuj Kumar Singh",
    role: "Happy Customer",
    initial: "A",
    review:
      "Aarogita has made healthy living so much easier. The products are fresh, natural and always meet my expectations.",
  },
  {
    name: "Mantu Singh",
    role: "Regular Customer",
    initial: "M",
    review:
      "I really appreciate the quality and freshness of Aarogita products. It has become my first choice for healthy food.",
  },
  {
    name: "Aashtha  Madhesiya",
    role: "Happy Customer",
    initial: "A",
    review:
      "The experience has been wonderful. I love the natural products and the convenience of choosing healthier options.",
  },
];

const Testimonial = () => {
  return (
    <section className="mb-8">
      <div className="mx-auto max-w-7xl">

        <div className="mb-8 text-left">
          <p className="mb-2 font-bold tracking-wider text-[#245638] ">
            TESTIMONIALS
          </p>

          <p className="mt-3 text-[13px]">
            Hear from people who trust Aarogita for healthier living.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((person, index) => (
            <div
              key={index}
              className="rounded-2xl border border-[#E5EBDD] bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-lg"
            >
              <Quote
                size={35}
                className="mb-5 text-[#78A66A]"
              />

              <div className="mb-4 flex gap-1 text-yellow-500">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={18}
                    fill="currentColor"
                  />
                ))}
              </div>

              <p className="min-h-[110px] leading-7 text-[15px]">
                "{person.review}"
              </p>

              <div className="mt-7 flex items-center gap-4 border-t border-gray-100 pt-5">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F0E9] text-xl font-bold text-[#244B37]">
                  {person.initial}
                </div>

                <div>
                  <h3 className="font-bold text-[#244B37]">
                    {person.name}
                  </h3>

                  <p className="text-xs text-gray-500">
                    {person.role}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default Testimonial;
