
import React, { useEffect, useState } from "react";
import { Star, Quote, Loader2, RefreshCw } from "lucide-react";
import testimonialService from "../../services/testimonialService";

const Testimonial = () => {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTestimonials = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await testimonialService.getTestimonials();

      setTestimonials(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      console.error("Testimonials API Error:", err);
      setError(err.message || "Unable to load testimonials.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTestimonials();
  }, []);

  return (
    <section className="mb-8">
      <div className="mx-auto max-w-7xl">

        {/* Section Heading */}
        <div className="mb-8 text-left">
          <p className="mb-2 font-bold tracking-wider text-[#245638]">
            TESTIMONIALS
          </p>

         
          <p className="mt-3 text-[13px] text-gray-600">
            Hear from people who trust Aarogita for healthier living.
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex min-h-[200px] items-center justify-center gap-3 text-[#245638]">
            <Loader2 className="animate-spin" size={25} />
            <p>Loading testimonials...</p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
            <p className="mb-4 text-sm text-red-600">
              {error}
            </p>

            <button
              onClick={fetchTestimonials}
              className="inline-flex items-center gap-2 rounded-lg bg-[#245638] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#193F29]"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && testimonials.length === 0 && (
          <div className="rounded-2xl border border-[#E5EBDD] bg-white p-10 text-center">
            <Quote
              size={35}
              className="mx-auto mb-3 text-[#78A66A]"
            />

            <h3 className="font-bold text-[#244B37]">
              No Testimonials Yet
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Customer experiences will appear here soon.
            </p>
          </div>
        )}

        {/* Testimonials Cards */}
        {!loading && !error && testimonials.length > 0 && (
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">

            {testimonials.map((person) => (
              <div
                key={person.id}
                className="rounded-2xl border border-[#E5EBDD] bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-lg"
              >
                <Quote
                  size={35}
                  className="mb-5 text-[#78A66A]"
                />

                {/* Dynamic Rating */}
                <div className="mb-4 flex gap-1 text-yellow-500">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={18}
                      fill={
                        star <= person.rating
                          ? "currentColor"
                          : "none"
                      }
                      className={
                        star <= person.rating
                          ? "text-yellow-500"
                          : "text-gray-300"
                      }
                    />
                  ))}
                </div>

                {/* Review */}
                <p className="min-h-[110px] break-words leading-7 text-[15px] text-gray-700">
                  "{person.content}"
                </p>

                {/* Customer Details */}
                <div className="mt-7 flex items-center gap-4 border-t border-gray-100 pt-5">

                  {person.avatarUrl ? (
                    <img
                      src={person.avatarUrl}
                      alt={person.name}
                      className="h-12 w-12 rounded-full border border-[#E5EBDD] object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E8F0E9] text-xl font-bold text-[#244B37]">
                      {person.name?.charAt(0)?.toUpperCase() || "C"}
                    </div>
                  )}

                  <div className="min-w-0">
                    <h3 className="font-bold text-[#244B37]">
                      {person.name}
                    </h3>

                    <p className="text-xs text-gray-500">
                      {person.role || "Happy Customer"}
                      {person.location && ` • ${person.location}`}
                    </p>
                  </div>

                </div>
              </div>
            ))}

          </div>
        )}

      </div>
    </section>
  );
};

export default Testimonial;
