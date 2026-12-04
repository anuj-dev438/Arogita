
import React from "react";
import {
  Leaf,
  CalendarDays,
  Clock,
  ArrowRight,
} from "lucide-react";

const blogs = [
  {
    id: 1,
    category: "Nutrition",
    title: "Benefits of Drinking Milk Daily",
    description:
      "Discover how daily milk supports strong bones, immunity and overall health.",
    image:
      "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=900&q=85",
    date: "15 Nov, 2026",
    readTime: "5 min read",
    link: "/blog/benefits-of-drinking-milk",
  },
  {
  id: 2,
  category: "Healthy Food",
  title: " A Protein-Rich Food",
  description:
    "Discover the goodness of fresh and natural dairy products, packed with essential nutrients to support a healthy lifestyle. Enjoy quality, freshness, and nutrition in every drop.",
image: "https://as1.ftcdn.net/v2/jpg/05/58/69/24/1000_F_558692454_3fckV1cWQOlKXlBRsJ1nZJlX1LRamtww.jpg",
  date: "12 Nov, 2026",
  readTime: "4 min read",
  link: "/blog/paneer-protein-benefits",
},
  {
    id: 3,
    category: "Lifestyle",
    title: "Why Fresh Dairy Matters",
    description:
      "Learn why choosing fresh and quality dairy products matters for everyday nutrition.",
    image:
      "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=900&q=85",
    date: "10 Nov, 2026",
    readTime: "6 min read",
    link: "/blog/importance-of-fresh-dairy",
  },
];

const BlogSection = () => {
  return (
    <section className="w-full mb-8 scroll-mt-24">

      <div className="w-full">

        {/* Heading */}
        <div className="flex flex-col items-start mb-5">

          <span className="inline-flex  py-1.5 text-[20px] font-bold text-[#245638] ">
            
            Our Blog
          </span>

         
           

          <p className="text-[13px] text-[#666] leading-relaxed">
            Explore useful tips about dairy, nutrition and healthy living.
          </p>

        </div>

        {/* Blog Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full">

          {blogs.map((blog) => (
            <article
              key={blog.id}
              className="group flex min-w-0 flex-col rounded-[14px] border border-[#eaeaea] bg-white p-[13px] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_6px_18px_rgba(27,77,50,0.08)]"
            >

              {/* Image */}
              <div className="relative mb-3 h-[145px] w-full overflow-hidden rounded-[10px] bg-[#f7f7f5]">
 
                <img
                  src={blog.image}
                  alt={blog.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />

                <span className="absolute left-2.5 top-2.5 rounded-full bg-[#1b4d32] px-3 py-1 text-[10px] font-semibold text-white">
                  {blog.category}
                </span>

              </div>

              {/* Content */}
              <div className="flex flex-1 flex-col items-start">

                <h3 className="mb-1.5 text-[15px] font-bold leading-snug text-[#1b4d32]">
                  {blog.title}
                </h3>

                <p className="mb-3 text-[12px] leading-[1.6] text-[#777]">
                  {blog.description}
                </p>

                {/* Meta */}
                <div className="mt-auto mb-3 flex w-full flex-wrap items-center gap-x-3 gap-y-2 border-t border-[#f0f0f0] pt-2.5 text-[10px] text-[#777]">

                  <span className="flex items-center gap-1">
                    <CalendarDays size={13} className="text-[#1b4d32]" />
                    {blog.date}
                  </span>

                  <span className="flex items-center gap-1">
                    <Clock size={13} className="text-[#1b4d32]" />
                    {blog.readTime}
                  </span>

                </div>
                

              </div>

            </article>
          ))}

        </div>

        
       

      </div>

    </section>
  );
};

export default BlogSection;
