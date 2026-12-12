
import React, { useEffect, useState } from "react";
import { getBanners } from "../../services/bannerService";

const HeroSlider = () => {
  const [banners, setBanners] = useState([]);
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(true);

  // Fetch banners from backend
  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const data = await getBanners("HOME");
        setBanners(data || []);
      } catch (error) {
        console.error("Failed to fetch banners:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBanners();
  }, []);

  // Automatic slider
  useEffect(() => {
    if (banners.length <= 1) return;

    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % banners.length);
    }, 2000);

    return () => clearInterval(interval);
  }, [banners.length]);

  if (loading) {
    return (
      <section className="relative mx-auto mt-4 h-[270px] overflow-hidden rounded-2xl bg-[#244B37] sm:h-[320px] lg:h-[390px] mb-8" />
    );
  }

  if (banners.length === 0) return null;

  return (
    <section className="relative mx-auto mt-4 w-full overflow-hidden rounded-2xl h-[270px] sm:h-[320px] lg:h-[390px] bg-[#244B37] mb-8">

      {banners.map((banner, index) => (
        <div
          key={banner.id}
          className={`absolute inset-0 bg-cover bg-center transition-opacity duration-700 ease-in-out ${
            current === index
              ? "opacity-100 z-10"
              : "opacity-0 z-0"
          }`}
          style={{
            backgroundImage: `url(${banner.imageUrl})`,
          }}
        >

          {/* Dark green overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#173D2B]/90 via-[#173D2B]/65 to-[#173D2B]/20" />

          {/* Banner Content */}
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
