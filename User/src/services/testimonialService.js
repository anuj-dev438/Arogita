
import apiRequest from "./api";

export const testimonialService = {
  // Get all active testimonials (Public API)
  getTestimonials: async () => {
    return await apiRequest("/testimonials", {
      method: "GET",
    });
  },

  // Get single testimonial by ID
  getTestimonialById: async (id) => {
    return await apiRequest(`/testimonials/${id}`, {
      method: "GET",
    });
  },

  // Submit customer testimonial (Login required)
  submitTestimonial: async (testimonialData) => {
    return await apiRequest("/testimonials/submit", {
      method: "POST",
      body: JSON.stringify(testimonialData),
    });
  },
};

export default testimonialService;
