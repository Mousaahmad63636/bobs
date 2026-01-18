import { useState, useRef, useEffect } from 'react';
import Head from 'next/head';
import Image from 'next/image';
import FloatingWhatsApp from '../components/FloatingWhatsApp';
import CartButton from '../components/CartButton';
import CartDrawer from '../components/CartDrawer';
import categoriesService from '../services/categoriesService';
import { fetchMenuItems } from '../services/firestoreService';
import { getSettings } from '../services/settingsService';

// Import components directly to avoid dynamic import issues on refresh
import MenuHeader from '../components/MenuHeader';
import MainCategoryNav from '../components/MainCategoryNav';
import SubcategorySlider from '../components/SubcategorySlider';
import MenuCategory from '../components/MenuCategory';
import { useSettings } from '../context/SettingsContext';

// Static Site Generation with Incremental Static Regeneration
// Page is pre-built and served instantly, then regenerated in background every 60 seconds
export async function getStaticProps() {
  try {
    // Fetch menu items
    const allMenuItems = await fetchMenuItems();
    const menuItems = allMenuItems.filter(item => !item.outOfStock);

    // Fetch categories
    const categories = await categoriesService.getAllCategories();

    // Transform menu data - NO images in static build for faster deployment
    const categorizedItems = menuItems.reduce((acc, item) => {
      const category = item.category || 'Other';
      if (!acc[category]) {
        acc[category] = [];
      }

      // Images are now hosted on ImgBB - use direct URLs
      // ImgBB automatically provides optimized images
      const imageUrl = item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100&h=100&fit=crop&blur=50';

      acc[category].push({
        id: item.id,
        name: item.name || 'Unknown Item',
        description: item.description || '',
        description2: item.description2 || '',
        price: item.price ? parseFloat(item.price) : 0,
        image: imageUrl,
        originalImage: item.image, // Same as image for ImgBB
        allergens: Array.isArray(item.allergens) ? item.allergens : [],
        dietary: [],
        isVegetarian: Boolean(item.isVegetarian),
        prepTime: item.prepTime || '',
        popular: Boolean(item.popular),
        ageRestricted: Boolean(item.ageRestricted),
        sortOrder: item.sortOrder !== undefined ? item.sortOrder : 100
      });

      return acc;
    }, {});

    const mainCategories = categories.map(category => {
      const subcategoriesWithItems = (category.subcategories || []).map(subcategory => {
        const subcategoryKey = `${category.id}-${subcategory.id}`;
        const items = categorizedItems[subcategoryKey] || [];

        items.sort((a, b) => {
          const sortA = a.sortOrder !== undefined ? a.sortOrder : 100;
          const sortB = b.sortOrder !== undefined ? b.sortOrder : 100;
          if (sortA !== sortB) {
            return sortA - sortB;
          }
          const dateA = a.createdAt?.toDate?.() || new Date(0);
          const dateB = b.createdAt?.toDate?.() || new Date(0);
          return dateA - dateB;
        });

        return {
          id: subcategory.id,
          name: subcategory.name,
          description: subcategory.description || `${subcategory.name.toLowerCase()}.`,
          items: items
        };
      });

      return {
        id: category.id,
        name: category.name,
        description: category.description,
        color: category.color,
        order: category.order,
        subcategories: subcategoriesWithItems
      };
    });

    mainCategories.sort((a, b) => (a.order || 0) - (b.order || 0));

    const menuData = {
      restaurant: {
        name: "",
        description: "",
        location: "Downtown District"
      },
      mainCategories: mainCategories
    };

    // Set initial active categories
    let initialMainCategory = '';
    let initialSubcategory = '';
    if (mainCategories.length > 0) {
      initialMainCategory = mainCategories[0].id;
      if (mainCategories[0].subcategories?.length > 0) {
        initialSubcategory = mainCategories[0].subcategories[0].id;
      }
    }

    // Fetch settings
    const settings = await getSettings();

    return {
      props: {
        menuData,
        initialMainCategory,
        initialSubcategory,
        settings
      },
      revalidate: 60 // Regenerate page every 60 seconds when there's a request
    };
  } catch (error) {
    console.error('Error in getStaticProps:', error);
    return {
      props: {
        menuData: {
          restaurant: {
            name: "",
            description: "",
            location: "Downtown District"
          },
          mainCategories: []
        },
        initialMainCategory: '',
        initialSubcategory: '',
        settings: {
          phoneNumber: '96100000000',
          currencySymbol: 'LBP'
        },
        error: error.message
      },
      revalidate: 60 // Still try to regenerate even on error
    };
  }
}

export default function Menu({ menuData: initialMenuData, initialMainCategory, initialSubcategory, error }) {
  const [activeMainCategory, setActiveMainCategory] = useState(initialMainCategory);
  const [activeSubcategory, setActiveSubcategory] = useState(initialSubcategory);
  const [heroImage, setHeroImage] = useState(null);
  const sectionRefs = useRef({});
  const settings = useSettings(); // Get fresh settings from context

  // Images are already included in initialMenuData from getStaticProps - no client fetch needed!

  // Load hero image client-side to reduce page data size
  useEffect(() => {
    const loadHeroImage = async () => {
      try {
        const response = await fetch('/api/hero-image');
        if (response.ok) {
          const data = await response.json();
          if (data.image) {
            setHeroImage(data);
          }
        }
      } catch (err) {
        console.log('Failed to load hero image:', err);
      }
    };

    loadHeroImage();
  }, []);

  const handleMainCategoryChange = (mainCategoryId) => {
    setActiveMainCategory(mainCategoryId);
    // Automatically select the first subcategory of the new main category
    const mainCategory = initialMenuData.mainCategories.find(cat => cat.id === mainCategoryId);
    if (mainCategory && mainCategory.subcategories && mainCategory.subcategories.length > 0) {
      setActiveSubcategory(mainCategory.subcategories[0].id);
    }
  };

  const handleSubcategoryChange = (subcategoryId) => {
    setActiveSubcategory(subcategoryId);
    // Scroll to the subcategory section with offset for sticky headers
    const element = sectionRefs.current[subcategoryId];
    if (element) {
      const headerOffset = 180; // Account for MenuHeader (96px) + SubcategorySlider (~60px) + padding
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  // Get current main category and its subcategories
  const currentMainCategory = initialMenuData?.mainCategories.find(cat => cat.id === activeMainCategory);
  const currentSubcategories = currentMainCategory?.subcategories || [];

  // Ensure activeSubcategory is valid for current main category
  useEffect(() => {
    if (currentSubcategories.length > 0) {
      const isValidSubcategory = currentSubcategories.some(sub => sub.id === activeSubcategory);
      if (!isValidSubcategory) {
        setActiveSubcategory(currentSubcategories[0].id);
      }
    }
  }, [activeMainCategory, currentSubcategories, activeSubcategory]);

  // Update active subcategory based on scroll position
  useEffect(() => {
    const handleScroll = () => {
      if (currentSubcategories.length === 0) return;
      
      const headerOffset = 180; // Same offset used for scrolling to sections
      let currentSection = currentSubcategories[0]?.id;
      
      for (const subcategory of currentSubcategories) {
        const element = sectionRefs.current[subcategory.id];
        if (element) {
          const rect = element.getBoundingClientRect();
          // Check if section top is above the threshold (header offset + some buffer)
          if (rect.top <= headerOffset + 50) {
            currentSection = subcategory.id;
          }
        }
      }
      
      if (currentSection && currentSection !== activeSubcategory) {
        setActiveSubcategory(currentSection);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentSubcategories, activeSubcategory]);

  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="text-[#0C6329] text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-[#0C6329] mb-2">Unable to Load Menu</h2>
          <p className="text-[#0C6329] mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-[#0C6329] text-white px-6 py-2 rounded-lg hover:bg-[#0a5323] transition-colors font-bold"
          >
            Try Again
          </button>
        </div>
        <FloatingWhatsApp phoneNumber={settings?.phoneNumber || '96100000000'} />
      </div>
    );
  }

  // Empty state - no categories created yet
  if (!initialMenuData.mainCategories || initialMenuData.mainCategories.length === 0) {
    return (
      <>
        <Head>
          <title>{initialMenuData.restaurant.name} - Mobile Menu</title>
          <meta name="description" content={initialMenuData.restaurant.description} />
          <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
        </Head>

        <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
          <MenuHeader restaurant={initialMenuData.restaurant} />

          <div className="flex items-center justify-center min-h-[60vh] px-6">
            <div className="text-center max-w-md mx-auto">
              <div className="text-8xl mb-6">🍽️</div>
              <h2 className="text-3xl font-bold text-[#0C6329] mb-4">
                Welcome to {initialMenuData.restaurant.name}!
              </h2>
              <p className="text-lg text-[#0C6329] mb-6 font-bold">
                Our delicious menu is being carefully crafted.
                Please check back soon for our amazing offerings!
              </p>
              <div className="bg-white border-2 border-[#0C6329] rounded-lg p-4 mb-6">
                <h3 className="font-bold text-[#0C6329] mb-2">🚀 Coming Soon:</h3>
                <p className="text-[#0C6329] text-sm font-bold">
                  Fresh ingredients, authentic flavors, and memorable dining experiences.
                </p>
              </div>
              <div className="text-sm text-[#0C6329] font-bold">
                <p className="mb-2">📍 {initialMenuData.restaurant.location}</p>
                <p>{initialMenuData.restaurant.description}</p>
              </div>
            </div>
          </div>

          <FloatingWhatsApp phoneNumber={settings.phoneNumber} />
        </div>
      </>
    );
  }

  return (
    <>
      <Head>
        <title>{initialMenuData.restaurant.name || 'Menu'}</title>
        <meta name="description" content={initialMenuData.restaurant.description} />
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
      </Head>

      <div className="min-h-screen bg-gray-50">
        {/* Hero Image Section */}
        {heroImage?.image && (
          <div className="relative w-full">
            <Image
              src={heroImage.image}
              alt="Restaurant Hero"
              width={1920}
              height={1080}
              className="w-full h-auto"
              priority
              placeholder="blur"
              blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R+Rw="
            />
          </div>
        )}

        {/* Main Category Navigation */}
        <MainCategoryNav
          mainCategories={initialMenuData.mainCategories}
          activeMainCategory={activeMainCategory}
          onMainCategoryChange={handleMainCategoryChange}
        />
        
        {/* Subcategory Slider */}
        <SubcategorySlider
          subcategories={currentSubcategories}
          activeSubcategory={activeSubcategory}
          onSubcategoryChange={handleSubcategoryChange}
        />
        
        {/* Menu Items */}
        <main className="pb-24 pt-2">
          {currentSubcategories.map((subcategory) => (
            <div key={subcategory.id} className="mb-4">
              {/* Section Header */}
              <div
                ref={el => sectionRefs.current[subcategory.id] = el}
                className="max-w-lg mx-auto px-3 py-2"
              >
                <h2 className="text-base font-semibold text-gray-900">
                  {subcategory.name}
                </h2>
                {subcategory.description && (
                  <p className="text-xs text-gray-500 mt-0.5">{subcategory.description}</p>
                )}
              </div>

              {/* Items */}
              <MenuCategory
                category={subcategory}
                isVisible={true}
              />
            </div>
          ))}

          {currentSubcategories.length === 0 && (
            <div className="text-center py-16 px-4">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <p className="text-gray-500 font-medium">No items available</p>
              <p className="text-gray-400 text-sm mt-1">Check back soon!</p>
            </div>
          )}
        </main>
        
        <FloatingWhatsApp phoneNumber={settings?.phoneNumber || '96100000000'} />
        <CartButton />
        <CartDrawer />

        <footer className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-sm border-t border-gray-100 py-2 z-10">
          <p className="text-center text-[10px] text-gray-400">Powered by Tech-Spot Systems</p>
        </footer>
      </div>
    </>
  );
}