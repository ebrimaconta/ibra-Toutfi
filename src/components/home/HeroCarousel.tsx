import { useNavigate } from 'react-router-dom';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Button } from '@/components/ui/button';
import Autoplay from 'embla-carousel-autoplay';
import carouselTools from '@/assets/carousel-tools.jpg';
import carouselBathroom from '@/assets/carousel-bathroom.jpg';
import carouselFlooring from '@/assets/carousel-flooring.jpg';
import carouselMaterials from '@/assets/carousel-materials.jpg';

const slides = [
  {
    image: carouselTools,
    title: 'Power Tools & Equipment',
    description: 'Professional grade tools for every project',
    categoryId: null,
    cta: 'Shop Tools'
  },
  {
    image: carouselBathroom,
    title: 'Bathroom Fittings',
    description: 'Premium fixtures and accessories',
    categoryId: null,
    cta: 'Shop Bathroom'
  },
  {
    image: carouselFlooring,
    title: 'Flooring Solutions',
    description: 'Quality flooring for every space',
    categoryId: null,
    cta: 'Shop Flooring'
  },
  {
    image: carouselMaterials,
    title: 'Building Materials',
    description: 'Everything you need for construction',
    categoryId: null,
    cta: 'Shop Materials'
  }
];

export const HeroCarousel = () => {
  const navigate = useNavigate();

  return (
    <section className="relative w-full">
      <Carousel
        opts={{
          align: 'start',
          loop: true,
        }}
        plugins={[
          Autoplay({
            delay: 5000,
          }),
        ]}
        className="w-full"
      >
        <CarouselContent>
          {slides.map((slide, index) => (
            <CarouselItem key={index}>
              <div className="relative h-[300px] md:h-[400px] lg:h-[500px] w-full overflow-hidden rounded-lg">
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="w-full h-full object-cover"
                  loading={index === 0 ? 'eager' : 'lazy'}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-transparent">
                  <div className="container mx-auto px-4 h-full flex items-center">
                    <div className="max-w-xl text-white">
                      <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-3 md:mb-4">
                        {slide.title}
                      </h2>
                      <p className="text-base md:text-lg lg:text-xl mb-4 md:mb-6 text-white/90">
                        {slide.description}
                      </p>
                      <Button
                        size="lg"
                        onClick={() => {
                          if (slide.categoryId) {
                            navigate(`/category/${slide.categoryId}`);
                          } else {
                            const element = document.querySelector('.products-section') as HTMLElement;
                            const top = element?.offsetTop || 800;
                            window.scrollTo({ top, behavior: 'smooth' });
                          }
                        }}
                        className="bg-primary hover:bg-primary/90"
                      >
                        {slide.cta}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="left-4 md:left-8" />
        <CarouselNext className="right-4 md:right-8" />
      </Carousel>
    </section>
  );
};
