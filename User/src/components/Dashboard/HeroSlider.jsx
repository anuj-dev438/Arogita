
import React, { useEffect, useState } from "react";

const banners = [
  {
    id: 1,
    title: "Nature's Goodness, Delivered Fresh.",
    subtitle: "Enjoy the goodness of fresh dairy products every day.",
    image: "/Images/banner1.jpg",
  },
  {
    id: 2,
    title: "Pure Freshness in Every Bite.",
    subtitle: "Discover the taste of fresh and quality dairy products.",
    image: "/Images/banner4.webp",
  },
  {
    id: 3,
    title: "A Healthier Way of Living.",
    subtitle: "Bring natural nutrition and freshness to your family.",
    image: "/Images/banner5.png",
  },
];
const HeroSlider = () => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % banners.length);
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative mx-auto mt-4 w-[100%] overflow-hidden rounded-2xl h-[270px] sm:h-[320px] lg:h-[390px] bg-[#244B37] mb-8">

      {banners.map((banner, index) => (
        <div
          key={banner.id}
          className={`absolute inset-0 bg-cover bg-center transition-opacity duration-700 ease-in-out ${
            current === index
              ? "opacity-100 z-10"
              : "opacity-0 z-0"
          }`}
          style={{
            backgroundImage: `url(${banner.image})`,
          }}
        >

          {/* Uniform dark green overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#173D2B]/90 via-[#173D2B]/65 to-[#173D2B]/20" />

          {/* Content */}
          <div className="relative z-10 flex h-full items-center px-6 sm:px-10 lg:px-16">

            <div className="max-w-xl text-[#FFFEF8]">

              <p className="mb-3 text-[10px] sm:text-xs font-semibold tracking-[3px] text-[#D6E8C9]">
                WELCOME TO AAROGITA
              </p>

              <h1 className="mb-3 text-2xl font-bold leading-tight sm:text-3xl lg:text-5xl">
                {banner.title}
              </h1>

              <p className="max-w-md text-xs leading-relaxed text-white/90 sm:text-sm lg:text-base">
                {banner.subtitle}
              </p>

            </div>
          </div>
        </div>
      ))}

    </section>
  );
};

export default HeroSlider;
