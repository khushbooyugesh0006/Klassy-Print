import React from 'react';
import { Hero } from './Hero';
import { CategorySection } from './CategorySection';
import { TrendingProductsSection } from './TrendingProductsSection';
import { FeaturedProductsSection } from './FeaturedProductsSection';
import { ProductSectionGrid } from './ProductSectionGrid';
import { CustomizerPromoBanner } from './CustomizerPromoBanner';
import { WhyChooseUs } from './WhyChooseUs';
import { FestivalBannerAndOffers } from '../festival/FestivalBannerAndOffers';
import { useApp } from '../../context/AppContext';

export const HomePage: React.FC = () => {
  const { products } = useApp();

  const publishedProducts = products.filter((p) => p.status !== 'Draft');

  const bestSellers = publishedProducts
    .filter((p) => p.isBestSeller || p.reviewCount >= 65)
    .slice(0, 5);

  const newArrivals = publishedProducts
    .filter((p) => p.isNew)
    .slice(0, 5);

  const recommended = [...publishedProducts]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 5);

  return (
    <div className="bg-[#f1f3f6]">
      <Hero />
      <FestivalBannerAndOffers />
      <CategorySection />
      <TrendingProductsSection />
      <FeaturedProductsSection />
      <CustomizerPromoBanner />
      <ProductSectionGrid title="Best Sellers" products={bestSellers} />
      <ProductSectionGrid title="New Arrivals" products={newArrivals} />
      <ProductSectionGrid title="Recommended Products" products={recommended} />
      <WhyChooseUs />
    </div>
  );
};
