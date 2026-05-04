import React, { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

const HeroSlider = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      id: 1,
      title: "Home & Garden",
      subtitle: "Transform your space",
      description: "Beautiful furniture and decor for every home",
      image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1200",
      cta: "Shop Home",
      url: `/products?category=Home & Garden`,
    },
    {
      id: 2,
      title: "Premium Electronics",
      subtitle: "Discover the latest tech innovations",
      description:
        "Up to 50% off on premium headphones, smartwatches, and more",
      image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1200",
      cta: "Shop Electronics",
      url: "/products?category=Electronics",
    },
    {
      id: 3,
      title: "Fashion Forward",
      subtitle: "Style meets comfort",
      description: "New arrivals in designer clothing and accessories",
      image: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=1200",
      cta: "Explore Fashion",
      url: "/products?category=Fashion",
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const slide = slides[currentSlide];

  return (
    <div className="relative h-[70vh] overflow-hidden rounded-2xl bg-blue-50/30">
      {/* Single Active Slide */}
      <div className="relative h-full">
        <div className="absolute inset-0 bg-cover bg-center transition-all duration-1000 blur-sm opacity-50 dark:opacity-20 scale-105"
          style={{ backgroundImage: `url(${slide.image})` }}
        />
        <div className="absolute inset-0 bg-white/40 dark:bg-slate-900/40 mix-blend-overlay" />
        <div className="relative h-full flex items-center justify-center text-center px-6">
          <div className="max-w-3xl animate-fade-in-up">
            <h3 className="text-lg font-medium text-blue-500 mb-2">
              {slide.subtitle}
            </h3>
            <h1 className="text-5xl md:text-7xl font-bold text-slate-900 dark:text-white mb-4 drop-shadow-sm">
              {slide.title}
            </h1>
            <p className="text-xl text-blue-600 dark:text-blue-400 mb-8 max-w-2xl mx-auto">
              {slide.description}
            </p>
            <Link
              to={slide.url}
              className="px-8 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-all duration-300 font-semibold text-lg shadow-lg shadow-blue-500/30 inline-block"
            >
              {slide.cta}
            </Link>
          </div>
        </div>
      </div>

      {/* Arrows */}
      <button
        onClick={prevSlide}
        className="hidden sm:block absolute left-6 top-1/2 transform -translate-y-1/2 p-3 bg-blue-500/10 hover:bg-blue-500 hover:text-white text-blue-600 border border-blue-500/20 rounded-lg transition-all"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button
        onClick={nextSlide}
        className="hidden sm:block absolute right-6 top-1/2 transform -translate-y-1/2 p-3 bg-blue-500/10 hover:bg-blue-500 hover:text-white text-blue-600 border border-blue-500/20 rounded-lg transition-all"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex space-x-3">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              index === currentSlide
                ? "bg-blue-500 w-8"
                : "bg-blue-300 hover:bg-blue-400"
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default HeroSlider;
