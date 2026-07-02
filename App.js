import React, { useState, useRef } from 'react';
import {
  Text,
  View,
  Image,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Switch,
  SafeAreaView,
  StatusBar,
  Dimensions,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Easing,
} from 'react-native';
import {
  Ionicons,
  Feather,
  MaterialCommunityIcons,
} from '@expo/vector-icons';
import tw from 'twrnc';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Master Product Catalog
const PRODUCT_CATALOG = [
  { 
    id: 'lettuce', 
    category: 'vegetables', 
    name: 'Boston Lettuce', 
    price: '1.10', 
    unit: 'piece', 
    approx: '~ 150 gr / piece', 
    origin: 'Spain', 
    img: require('./assets/boston_lettuce.png'), 
    desc: 'Lettuce is an annual plant of the daisy family, Asteraceae. It is most often grown as a leaf vegetable, but sometimes for its stem and seeds. Lettuce is most often used for salads, although it is also seen in other kinds of food, such as soups, sandwiches and wraps; it can also be grilled.' 
  },
  { 
    id: 'cauliflower', 
    category: 'vegetables', 
    name: 'Purple Cauliflower', 
    price: '1.85', 
    unit: 'kg', 
    approx: '~ 1 kg / piece', 
    origin: 'France', 
    img: require('./assets/purple_cauliflower.png'), 
    desc: 'Purple cauliflower is a stunning colorful variety of cauliflower that tastes similar to white cauliflower but with a sweeter and nuttier flavor. It gets its vibrant purple color from anthocyanins, which are powerful antioxidants.' 
  },
  { 
    id: 'cabbage', 
    category: 'vegetables', 
    name: 'Savoy Cabbage', 
    price: '1.45', 
    unit: 'piece', 
    approx: '~ 800 gr / piece', 
    origin: 'Italy', 
    img: require('./assets/savoy_cabbage.png'), 
    desc: 'Savoy cabbage is a variety of the plant species Brassica oleracea. Savoy cabbage is round and has crinkled, emerald-green leaves. The leaves are tender and have a mild, sweet flavor, making them ideal for cooking or stuffing.' 
  },
  { 
    id: 'orange', 
    category: 'fruits', 
    name: 'Fresh Oranges', 
    price: '2.20', 
    unit: 'kg', 
    approx: '~ 150 gr / piece', 
    origin: 'Greece', 
    img: require('./assets/fruits_category.png'), 
    desc: 'Oranges are a type of low calorie, highly nutritious citrus fruit. As part of a healthy and varied diet, oranges contribute to strong, clear skin and can help lower a person’s risk of many conditions.' 
  },
  { 
    id: 'croissant', 
    category: 'bread', 
    name: 'Golden Croissant', 
    price: '1.50', 
    unit: 'piece', 
    approx: '~ 80 gr / piece', 
    origin: 'France', 
    img: require('./assets/bread_category.png'), 
    desc: 'A croissant is a buttery, flaky, viennoiserie pastry named for its historical crescent shape. Croissants and other viennoiserie are made of a layered yeast-leavened dough.' 
  },
  { 
    id: 'chocolate', 
    category: 'sweets', 
    name: 'Chocolate Pralines', 
    price: '3.80', 
    unit: 'box', 
    approx: '~ 250 gr / box', 
    origin: 'Belgium', 
    img: require('./assets/sweets_category.png'), 
    desc: 'Belgian chocolate pralines are famous worldwide for their premium quality, rich filling, and elegant presentation. Made of a chocolate shell filled with soft hazelnut paste, ganache, or marzipan.' 
  }
];

/* ==========================================================================
   Tactile Spring Scale Button Component (Haptic Animation with Tailwind CSS)
   ========================================================================== */
const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);

const ScaleButton = ({ children, onPress, style, activeOpacity = 0.9 }) => {
  const scaleValue = useRef(new Animated.Value(1)).current;

  const onPressIn = () => {
    Animated.timing(scaleValue, {
      toValue: 0.95,
      duration: 110,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  };

  const onPressOut = () => {
    Animated.spring(scaleValue, {
      toValue: 1,
      velocity: 1.5,
      tension: 60,
      friction: 8,
      useNativeDriver: true,
    }).start();
  };

  return (
    <AnimatedTouchableOpacity
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      activeOpacity={activeOpacity}
      style={[style, { transform: [{ scale: scaleValue }] }]}
    >
      {children}
    </AnimatedTouchableOpacity>
  );
};

export default function App() {
  // Navigation State
  const [currentScreen, setCurrentScreen] = useState('Splash'); // Splash, Categories, ProductsList, ItemDetail, Checkout, Payment, Profile
  
  // Transition Animation States (Optimized with Easing & Springs)
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  // Welcome Overlay & Confetti Animation States
  const [showWelcome, setShowWelcome] = useState(false);
  const welcomeFade = useRef(new Animated.Value(0)).current;
  const welcomeScale = useRef(new Animated.Value(0.8)).current;

  // Custom Confetti System Particles (45 particles)
  const confettiParticles = useRef([...Array(45)].map(() => ({
    x: new Animated.Value(SCREEN_WIDTH / 2),
    y: new Animated.Value(SCREEN_HEIGHT),
    rot: new Animated.Value(0),
    color: ['#FFC107', '#FF5722', '#E91E63', '#9C27B0', '#3F51B5', '#00BCD4', '#4CAF50', '#8BC34A'][Math.floor(Math.random() * 8)],
    size: Math.random() * 8 + 6,
    shape: ['circle', 'square'][Math.floor(Math.random() * 2)],
    tilt: Math.random() * 360,
  }))).current;

  // Active dynamic pointers
  const [selectedCategoryId, setSelectedCategoryId] = useState('vegetables'); // vegetables, fruits, bread, sweets
  const [selectedProductId, setSelectedProductId] = useState('lettuce');

  // Global State
  const [cartCount, setCartCount] = useState(0);
  const [likedProducts, setLikedProducts] = useState({
    lettuce: false,
    cauliflower: false,
    cabbage: false,
    orange: false,
    croissant: false,
    chocolate: false,
  });

  // Cart Badge Animation State
  const badgeScale = useRef(new Animated.Value(1)).current;

  // Delivery & Settings State
  const [deliveryOption, setDeliveryOption] = useState('drone'); // pickup, courier, drone
  const [nonContact, setNonContact] = useState(true);

  // Payment Form State
  const [cardHolder, setCardHolder] = useState('Alexandra Smith');
  const [cardNumber, setCardNumber] = useState('4747 4747 4747 4747');
  const [cardExpiry, setCardExpiry] = useState('07/21');
  const [cardCvc, setCardCvc] = useState('474');

  // Checkout Masked Card
  const [savedCardNumber, setSavedCardNumber] = useState('4747 4747 4747 4747');

  // Search States
  const [searchCategory, setSearchCategory] = useState('');
  const [searchProduct, setSearchProduct] = useState('');

  // Handle Dynamic Screen Navigation (Instant responsive transition)
  const navigateTo = (targetScreen) => {
    // Stage 1: Swap screen content instantly (0ms delay)
    setCurrentScreen(targetScreen);
    
    // Stage 2: Reset animation inputs immediately
    fadeAnim.setValue(0);
    slideAnim.setValue(12); // Start slightly lower
    
    // Stage 3: Smooth, luxurious fluid entry transitions
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 45,
        friction: 9,
        useNativeDriver: true,
      })
    ]).start();
  };

  // Trigger Confetti Blast & Welcome Card Overlay
  const triggerConfettiAndWelcome = () => {
    setShowWelcome(true);

    // Fade in the welcome card gently
    Animated.parallel([
      Animated.timing(welcomeFade, {
        toValue: 1,
        duration: 350,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(welcomeScale, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      })
    ]).start();

    // Fire Confetti Particles
    confettiParticles.forEach((p) => {
      // Reset values to bottom center
      p.x.setValue(SCREEN_WIDTH / 2);
      p.y.setValue(SCREEN_HEIGHT - 60);
      p.rot.setValue(0);

      // Random target paths
      const targetY = Math.random() * (SCREEN_HEIGHT * 0.5) + (SCREEN_HEIGHT * 0.15); // upper half
      const targetX = Math.random() * SCREEN_WIDTH;
      const targetRot = Math.random() * 720 - 360;

      // Sequential animation: Shoot up, then fall down
      Animated.sequence([
        // Phase A: Explosion upward
        Animated.parallel([
          Animated.timing(p.x, {
            toValue: targetX,
            duration: 600 + Math.random() * 200,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(p.y, {
            toValue: targetY,
            duration: 600 + Math.random() * 200,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(p.rot, {
            toValue: targetRot,
            duration: 600 + Math.random() * 200,
            useNativeDriver: true,
          })
        ]),
        // Phase B: Cascade down
        Animated.parallel([
          Animated.timing(p.x, {
            toValue: targetX + (Math.random() * 120 - 60),
            duration: 1400 + Math.random() * 400,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
          Animated.timing(p.y, {
            toValue: SCREEN_HEIGHT + 30,
            duration: 1400 + Math.random() * 400,
            easing: Easing.in(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(p.rot, {
            toValue: targetRot + (Math.random() * 360),
            duration: 1400 + Math.random() * 400,
            useNativeDriver: true,
          })
        ])
      ]).start();
    });

    // After 2.6 seconds, fade out and navigate to Categories
    setTimeout(() => {
      Animated.timing(welcomeFade, {
        toValue: 0,
        duration: 350,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }).start(() => {
        setShowWelcome(false);
        navigateTo('Categories');
      });
    }, 2600);
  };

  // Handle Like Toggle
  const toggleLike = (productId) => {
    setLikedProducts((prev) => ({
      ...prev,
      [productId]: !prev[productId],
    }));
  };

  // Add Item to Cart with Smooth Soft Spring Badge Animation
  const handleAddToCart = (productName) => {
    setCartCount((prev) => prev + 1);
    
    // Trigger soft bounce on the badge
    badgeScale.setValue(1);
    Animated.sequence([
      Animated.timing(badgeScale, {
        toValue: 1.35,
        duration: 140,
        useNativeDriver: true,
      }),
      Animated.spring(badgeScale, {
        toValue: 1,
        tension: 60,
        friction: 8,
        useNativeDriver: true,
      })
    ]).start();

    Alert.alert('Succès', `${productName} a été ajouté au panier.`);
  };

  // Sync Card Number Input Formatting
  const handleCardNumberChange = (text) => {
    let cleaned = text.replace(/[^0-9]/g, '');
    let formatted = '';
    for (let i = 0; i < cleaned.length; i++) {
      if (i > 0 && i % 4 === 0) {
        formatted += ' ';
      }
      formatted += cleaned[i];
    }
    setCardNumber(formatted.slice(0, 19));
  };

  // Sync Expiry input Formatting (MM/YY)
  const handleExpiryChange = (text) => {
    let cleaned = text.replace(/[^0-9]/g, '');
    let formatted = cleaned;
    if (cleaned.length > 2) {
      formatted = cleaned.slice(0, 2) + '/' + cleaned.slice(2, 4);
    }
    setCardExpiry(formatted.slice(0, 5));
  };

  // CVC formatting
  const handleCvcChange = (text) => {
    let cleaned = text.replace(/[^0-9]/g, '');
    setCardCvc(cleaned.slice(0, 3));
  };

  // Save Card
  const savePaymentCard = () => {
    const digitsOnly = cardNumber.replace(/\s+/g, '');
    if (digitsOnly.length < 16) {
      Alert.alert('Erreur', 'Veuillez entrer un numéro de carte à 16 chiffres.');
      return;
    }
    if (cardExpiry.length < 5) {
      Alert.alert('Erreur', "Veuillez entrer une date d'expiration valide (MM/YY).");
      return;
    }
    if (cardCvc.length < 3) {
      Alert.alert('Erreur', 'Veuillez entrer un code CVC valide.');
      return;
    }

    setSavedCardNumber(cardNumber);
    Alert.alert('Succès', 'Votre carte bancaire a été enregistrée.');
    navigateTo('Checkout');
  };

  // Autofill mock scan
  const handleCameraScan = () => {
    setCardHolder('Alexandra Smith');
    setCardNumber('4747 4747 4747 4747');
    setCardExpiry('07/21');
    setCardCvc('474');
    Alert.alert('Scan d\'appareil photo', 'Informations de carte pré-remplies.');
  };

  // Navigation router
  const renderScreen = () => {
    switch (currentScreen) {
      case 'Splash':
        return renderSplashScreen();
      case 'Categories':
        return renderCategoriesScreen();
      case 'ProductsList':
        return renderProductsListScreen();
      case 'ItemDetail':
        return renderItemDetailScreen();
      case 'Checkout':
        return renderCheckoutScreen();
      case 'Payment':
        return renderPaymentScreen();
      case 'Profile':
        return renderProfileScreen();
      default:
        return renderSplashScreen();
    }
  };

  /* ==========================================================================
     SCREENS RENDERING FUNCTIONS (Tailwind CSS styled with twrnc)
     ========================================================================== */

  // 1. Splash Screen
  const renderSplashScreen = () => {
    return (
      <View style={tw`flex-1 bg-[#F6F5F5]`}>
        {/* Upper Purple Area with waves */}
        <View style={tw`flex-[1.2] bg-[#A259FF] justify-center px-7.5 relative overflow-hidden`}>
          <View style={[tw`absolute rounded-full bg-[rgba(255,255,255,0.05)]`, { width: SCREEN_WIDTH * 2, height: SCREEN_WIDTH * 2, borderRadius: SCREEN_WIDTH * 0.8, top: -SCREEN_WIDTH * 0.9, left: -SCREEN_WIDTH * 0.5 }]} />
          <View style={[tw`absolute rounded-full bg-[rgba(255,255,255,0.03)]`, { width: SCREEN_WIDTH * 2, height: SCREEN_WIDTH * 2, borderRadius: SCREEN_WIDTH * 0.8, top: -SCREEN_WIDTH * 0.85, left: -SCREEN_WIDTH * 0.4 }]} />
          
          <View style={tw`w-16 h-16 rounded-full bg-[#E5E0F2] justify-center items-center mt-5`}>
            <Text style={tw`text-[32px] font-bold text-[#7203FF]`}>D</Text>
          </View>
        </View>

        {/* Lower Content Card */}
        <View style={tw`bg-[#F6F5F5] rounded-t-[30px] pt-9 px-7.5 pb-8 items-center -mt-5`}>
          <View style={tw`w-[104px] h-[104px] rounded-full bg-white justify-center items-center mb-6`}>
            <Feather name="box" size={36} color="#2D0C57" />
          </View>
          
          <Text style={tw`text-[28px] font-bold text-[#2D0C57] text-center leading-[34px] mb-4`}>Non-Contact Deliveries</Text>
          
          <Text style={tw`text-[15px] text-[#9586A8] text-center leading-6 mb-7`}>
            When placing an order, select the option “Contactless delivery” and the courier will leave your order at the door.
          </Text>

          <ScaleButton 
            style={tw`w-full h-14 bg-[#0BCE83] rounded-lg justify-center items-center`} 
            onPress={triggerConfettiAndWelcome}
          >
            <Text style={tw`text-white text-[15px] font-semibold tracking-wider`}>ORDER NOW</Text>
          </ScaleButton>

          <ScaleButton 
            style={tw`w-full h-12 justify-center items-center mt-2`} 
            onPress={() => Alert.alert('Figma Replication', 'Expo Go Application Prototype')}
          >
            <Text style={tw`text-[#9586A8] text-[15px] font-semibold`}>DISMISS</Text>
          </ScaleButton>
        </View>
      </View>
    );
  };

  // 2. Categories Screen
  const renderCategoriesScreen = () => {
    const categories = [
      { id: 'vegetables', title: 'Vegetables', count: 43, img: require('./assets/vegetables_category.png') },
      { id: 'fruits', title: 'Fruits', count: 32, img: require('./assets/fruits_category.png') },
      { id: 'bread', title: 'Bread', count: 22, img: require('./assets/bread_category.png') },
      { id: 'sweets', title: 'Sweets', count: 56, img: require('./assets/sweets_category.png') },
    ];

    const filteredCategories = categories.filter(c =>
      c.title.toLowerCase().includes(searchCategory.toLowerCase())
    );

    return (
      <SafeAreaView style={tw`flex-1 bg-[#F6F5F5]`}>
        <View style={tw`flex-1 px-5 justify-between`}>
          <Text style={tw`text-[28px] font-bold text-[#2D0C57] mt-5 mb-2.5`}>Categories</Text>

          {/* Search bar */}
          <View style={tw`flex-row items-center bg-white rounded-3xl border border-[#D9D0E3] h-12 px-4 my-3`}>
            <Feather name="search" size={20} color="#9586A8" style={tw`mr-2.5`} />
            <TextInput
              style={tw`flex-1 text-base text-[#2D0C57]`}
              placeholder="Search"
              placeholderTextColor="#9586A8"
              value={searchCategory}
              onChangeText={setSearchCategory}
            />
          </View>

          {/* Categories Grid */}
          <ScrollView contentContainerStyle={tw`flex-row flex-wrap justify-between py-2.5`} showsVerticalScrollIndicator={false}>
            {filteredCategories.map((item) => (
              <ScaleButton
                key={item.id}
                style={tw`bg-white border border-[#D9D0E3] rounded-lg w-[47%] mb-4 overflow-hidden`}
                onPress={() => {
                  setSelectedCategoryId(item.id);
                  navigateTo('ProductsList');
                }}
              >
                <View style={tw`w-full`}>
                  <Image source={item.img} style={tw`w-full h-[110px] bg-[#F8F9FA]`} resizeMode="cover" />
                  <View style={tw`p-3`}>
                    <Text style={tw`text-[15px] font-semibold text-[#2D0C57] mb-1`}>{item.title}</Text>
                    <Text style={tw`text-[12px] text-[#9586A8]`}>({item.count})</Text>
                  </View>
                </View>
              </ScaleButton>
            ))}
          </ScrollView>

          {/* Bottom Tab Bar */}
          {renderBottomTabBar('categories')}
        </View>
      </SafeAreaView>
    );
  };

  // 3. Products List Screen
  const renderProductsListScreen = () => {
    const products = PRODUCT_CATALOG.filter(p => p.category === selectedCategoryId);
    
    const filteredProducts = products.filter(p =>
      p.name.toLowerCase().includes(searchProduct.toLowerCase())
    );

    const getCategoryDisplayTitle = () => {
      switch (selectedCategoryId) {
        case 'vegetables': return 'Vegetables';
        case 'fruits': return 'Fruits';
        case 'bread': return 'Bread';
        case 'sweets': return 'Sweets';
        default: return 'Products';
      }
    };

    return (
      <SafeAreaView style={tw`flex-1 bg-[#F6F5F5]`}>
        <View style={tw`flex-1 px-5 justify-between`}>
          {/* Header row */}
          <View style={tw`flex-row items-center py-3.5 gap-4`}>
            <ScaleButton onPress={() => navigateTo('Categories')} style={tw`w-11 h-11 justify-center items-center`}>
              <Ionicons name="chevron-back" size={24} color="#2D0C57" />
            </ScaleButton>
            <Text style={tw`text-[22px] font-bold text-[#2D0C57]`}>{getCategoryDisplayTitle()}</Text>
          </View>

          {/* Search bar */}
          <View style={tw`flex-row items-center bg-white rounded-3xl border border-[#D9D0E3] h-12 px-4 my-3`}>
            <Feather name="search" size={20} color="#9586A8" style={tw`mr-2.5`} />
            <TextInput
              style={tw`flex-1 text-base text-[#2D0C57]`}
              placeholder="Search"
              placeholderTextColor="#9586A8"
              value={searchProduct}
              onChangeText={setSearchProduct}
            />
          </View>

          {/* Horizontal Pills Scroll */}
          {selectedCategoryId === 'vegetables' && (
            <View style={{ height: 46, marginBottom: 12 }}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={tw`pl-1 pr-5 items-center gap-2`}>
                <ScaleButton style={tw`px-4 py-2 bg-[#E5E0F2] rounded-2xl`}>
                  <View style={tw`flex-row items-center`}>
                    <Ionicons name="checkmark" size={14} color="#7203FF" style={tw`mr-1.5`} />
                    <Text style={tw`text-[#7203FF] text-[13px] font-semibold`}>Cabbage and lettuce (14)</Text>
                  </View>
                </ScaleButton>
                <View style={tw`px-4 py-2 bg-white rounded-2xl border border-[#D9D0E3]`}><Text style={tw`text-[#9586A8] text-[13px] font-medium`}>Cucumbers and tomatoes (10)</Text></View>
                <View style={tw`px-4 py-2 bg-white rounded-2xl border border-[#D9D0E3]`}><Text style={tw`text-[#9586A8] text-[13px] font-medium`}>Onions and garlic (8)</Text></View>
                <View style={tw`px-4 py-2 bg-white rounded-2xl border border-[#D9D0E3]`}><Text style={tw`text-[#9586A8] text-[13px] font-medium`}>Peppers (7)</Text></View>
              </ScrollView>
            </View>
          )}

          {/* Product list */}
          <ScrollView showsVerticalScrollIndicator={false} style={tw`flex-1`}>
            <View style={tw`gap-5 pb-6`}>
              {filteredProducts.map((item) => (
                <ScaleButton
                  key={item.id}
                  style={tw`w-full bg-transparent`}
                  onPress={() => {
                    setSelectedProductId(item.id);
                    navigateTo('ItemDetail');
                  }}
                >
                  <View style={tw`flex-row w-full gap-4`}>
                    <Image source={item.img} style={tw`w-[110px] h-[100px] rounded-lg bg-white`} resizeMode="cover" />
                    <View style={tw`flex-1 justify-between py-1`}>
                      <Text style={tw`text-[17px] font-semibold text-[#2D0C57]`}>{item.name}</Text>
                      <View style={tw`flex-row items-baseline`}>
                        <Text style={tw`text-[20px] font-bold text-[#2D0C57]`}>{item.price}</Text>
                        <Text style={tw`text-sm text-[#9586A8]`}> € / {item.unit}</Text>
                      </View>
                      
                      {/* Row of buttons */}
                      <View style={tw`flex-row gap-4 mt-2`}>
                        <TouchableOpacity
                          style={[tw`w-11 h-11 border border-[#D9D0E3] rounded-lg bg-white justify-center items-center`, likedProducts[item.id] && tw`bg-[#FFE5EC] border-[#FF4D6D]`]}
                          onPress={() => toggleLike(item.id)}
                        >
                          <Ionicons 
                            name={likedProducts[item.id] ? "heart" : "heart-outline"} 
                            size={20} 
                            color={likedProducts[item.id] ? "#ff4d6d" : "#9586A8"} 
                          />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={tw`w-11 h-11 rounded-lg bg-[#0BCE83] justify-center items-center`}
                          onPress={() => handleAddToCart(item.name)}
                        >
                          <Feather name="plus" size={20} color="#FFFFFF" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </ScaleButton>
              ))}

              {filteredProducts.length === 0 && (
                <View style={tw`py-10 items-center`}>
                  <Text style={tw`text-[#9586A8] text-[15px]`}>Aucun produit trouvé</Text>
                </View>
              )}
            </View>
          </ScrollView>

          {/* Bottom Tab Bar */}
          {renderBottomTabBar('categories')}
        </View>
      </SafeAreaView>
    );
  };

  // 4. Item Detail Screen
  const renderItemDetailScreen = () => {
    const product = PRODUCT_CATALOG.find(p => p.id === selectedProductId) || PRODUCT_CATALOG[0];

    return (
      <View style={tw`flex-1 bg-[#F6F5F5]`}>
        {/* Background / Hero Area */}
        <View style={[tw`bg-[#ECF5EB] relative`, { height: SCREEN_HEIGHT * 0.35 }]}>
          <Image source={product.img} style={tw`w-full h-full`} resizeMode="cover" />
          
          <ScaleButton onPress={() => navigateTo('ProductsList')} style={tw`absolute top-12 left-5 w-11 h-11 rounded-full bg-[rgba(0,0,0,0.2)] justify-center items-center`}>
            <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
          </ScaleButton>

          {/* Page Indicators */}
          <View style={[tw`absolute bottom-6 flex-row gap-2`, { left: '50%', transform: [{ translateX: -18 }] }]}>
            <View style={tw`w-2 h-2 rounded-full bg-white`} />
            <View style={tw`w-2 h-2 rounded-full bg-[rgba(255,255,255,0.4)]`} />
            <View style={tw`w-2 h-2 rounded-full bg-[rgba(255,255,255,0.4)]`} />
          </View>
        </View>

        {/* Sliding card */}
        <View style={tw`flex-1 bg-[#F6F5F5] rounded-t-[30px] -mt-5 pt-7.5 px-6`}>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
            <Text style={tw`text-[28px] font-bold text-[#2D0C57] mb-2`}>{product.name}</Text>
            
            <View style={tw`flex-row items-baseline mb-1`}>
              <Text style={tw`text-[28px] font-bold text-[#2D0C57]`}>{product.price}</Text>
              <Text style={tw`text-lg text-[#9586A8]`}> € / {product.unit}</Text>
            </View>
            <Text style={tw`text-[15px] text-[#0BCE83] font-semibold mb-5`}>{product.approx}</Text>

            <Text style={tw`text-[20px] font-bold text-[#2D0C57] mb-2.5`}>{product.origin}</Text>
            <Text style={tw`text-sm text-[#9586A8] leading-[22px] mb-6`}>{product.desc}</Text>

            {/* Bottom Actions footer */}
            <View style={tw`flex-row gap-4 mt-2.5`}>
              <TouchableOpacity
                style={[tw`w-14 h-14 border border-[#D9D0E3] rounded-lg bg-white justify-center items-center`, likedProducts[product.id] && tw`bg-[#FFE5EC] border-[#FF4D6D]`]}
                onPress={() => toggleLike(product.id)}
              >
                <Ionicons 
                  name={likedProducts[product.id] ? "heart" : "heart-outline"} 
                  size={24} 
                  color={likedProducts[product.id] ? "#ff4d6d" : "#9586A8"} 
                />
              </TouchableOpacity>

              <ScaleButton
                style={tw`flex-1 h-14 bg-[#0BCE83] rounded-lg justify-center items-center flex-row`}
                onPress={() => handleAddToCart(product.name)}
              >
                <Feather name="shopping-cart" size={20} color="#FFFFFF" style={tw`mr-2`} />
                <Text style={tw`text-white text-[15px] font-semibold tracking-wider`}>ADD TO CART</Text>
              </ScaleButton>
            </View>
          </ScrollView>
        </View>
      </View>
    );
  };

  // 5. Checkout Screen
  const renderCheckoutScreen = () => {
    const cardMask = savedCardNumber ? savedCardNumber.split(' ') : ['4747'];
    const lastFour = cardMask[cardMask.length - 1] || '4747';

    return (
      <SafeAreaView style={tw`flex-1 bg-[#F6F5F5]`}>
        <View style={tw`flex-1 px-5 justify-between`}>
          {/* Header row */}
          <View style={tw`flex-row items-center py-3.5 gap-4`}>
            <ScaleButton onPress={() => navigateTo('ProductsList')} style={tw`w-11 h-11 justify-center items-center`}>
              <Ionicons name="chevron-back" size={24} color="#2D0C57" />
            </ScaleButton>
            <Text style={tw`text-[22px] font-bold text-[#2D0C57]`}>Checkout</Text>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={tw`flex-1 mt-3`}>
            <View style={tw`gap-6 pb-6`}>
              
              {/* Payment Section */}
              <View style={tw`gap-3`}>
                <View style={tw`flex-row justify-between items-center`}>
                  <Text style={tw`text-lg font-bold text-[#2D0C57]`}>Payment method</Text>
                  <TouchableOpacity onPress={() => navigateTo('Payment')}>
                    <Text style={tw`text-[#7203FF] text-sm font-bold tracking-wider`}>CHANGE</Text>
                  </TouchableOpacity>
                </View>
                <View style={tw`flex-row items-center py-1`}>
                  <Ionicons name="card-outline" size={24} color="#2D0C57" style={tw`mr-4`} />
                  <Text style={tw`text-[15px] text-[#9586A8]`}>**** **** **** {lastFour}</Text>
                </View>
              </View>

              {/* Address Section */}
              <View style={tw`gap-3`}>
                <View style={tw`flex-row justify-between items-center`}>
                  <Text style={tw`text-lg font-bold text-[#2D0C57]`}>Delivery address</Text>
                  <TouchableOpacity onPress={() => Alert.alert('Adresse', 'Modification indisponible dans la maquette.')}>
                    <Text style={tw`text-[#7203FF] text-sm font-bold tracking-wider`}>CHANGE</Text>
                  </TouchableOpacity>
                </View>
                <View style={tw`flex-row items-center py-1`}>
                  <Ionicons name="home-outline" size={24} color="#2D0C57" style={tw`mr-4 self-start mt-0.5`} />
                  <View style={tw`flex-1`}>
                    <Text style={tw`text-[15px] font-semibold text-[#2D0C57] mb-0.5`}>Alexandra Smith</Text>
                    <Text style={tw`text-sm text-[#9586A8]`}>Cēsu 31 k-2 9.st, SIA Chili</Text>
                    <Text style={tw`text-sm text-[#9586A8]`}>Rīga, LV-1012, Latvia</Text>
                  </View>
                </View>
              </View>

              {/* Delivery Options Section */}
              <View style={tw`gap-3`}>
                <View style={tw`flex-row justify-between items-center`}>
                  <Text style={tw`text-lg font-bold text-[#2D0C57]`}>Delivery options</Text>
                  <TouchableOpacity onPress={() => Alert.alert('Livraison', 'Option de livraison changée.')}>
                    <Text style={tw`text-[#7203FF] text-sm font-bold tracking-wider`}>CHANGE</Text>
                  </TouchableOpacity>
                </View>

                {/* Delivery options list */}
                <View style={tw`gap-3`}>
                  {/* Option 1: Pickup */}
                  <ScaleButton
                    style={tw`w-full bg-transparent`}
                    onPress={() => setDeliveryOption('pickup')}
                  >
                    <View style={tw`flex-row items-center w-full py-1.5`}>
                      <Ionicons name="location-outline" size={22} color={deliveryOption === 'pickup' ? '#2D0C57' : '#9586A8'} style={tw`mr-3`} />
                      <Text style={[tw`flex-1 text-[15px] text-[#9586A8]`, deliveryOption === 'pickup' && tw`text-[#2D0C57] font-semibold`]}>I'll pick it up myself</Text>
                      {deliveryOption === 'pickup' && <Ionicons name="checkmark" size={20} color="#7203FF" />}
                    </View>
                  </ScaleButton>

                  {/* Option 2: Courier */}
                  <ScaleButton
                    style={tw`w-full bg-transparent`}
                    onPress={() => setDeliveryOption('courier')}
                  >
                    <View style={tw`flex-row items-center w-full py-1.5`}>
                      <MaterialCommunityIcons name="truck-delivery-outline" size={22} color={deliveryOption === 'courier' ? '#2D0C57' : '#9586A8'} style={tw`mr-3`} />
                      <Text style={[tw`flex-1 text-[15px] text-[#9586A8]`, deliveryOption === 'courier' && tw`text-[#2D0C57] font-semibold`]}>By courier</Text>
                      {deliveryOption === 'courier' && <Ionicons name="checkmark" size={20} color="#7203FF" />}
                    </View>
                  </ScaleButton>

                  {/* Option 3: Drone */}
                  <ScaleButton
                    style={tw`w-full bg-transparent`}
                    onPress={() => setDeliveryOption('drone')}
                  >
                    <View style={tw`flex-row items-center w-full py-1.5`}>
                      <MaterialCommunityIcons name="drone" size={22} color={deliveryOption === 'drone' ? '#2D0C57' : '#9586A8'} style={tw`mr-3`} />
                      <Text style={[tw`flex-1 text-[15px] text-[#9586A8]`, deliveryOption === 'drone' && tw`text-[#2D0C57] font-semibold`]}>By drone</Text>
                      {deliveryOption === 'drone' && <Ionicons name="checkmark" size={20} color="#7203FF" />}
                    </View>
                  </ScaleButton>
                </View>
              </View>

              {/* Toggle contactless */}
              <View style={tw`flex-row justify-between items-center mt-2.5`}>
                <Text style={tw`text-lg font-bold text-[#2D0C57]`}>Non-contact-delivery</Text>
                <Switch
                  trackColor={{ false: '#E2E2E2', true: '#E5E0F2' }}
                  thumbColor={nonContact ? '#7203FF' : '#FFFFFF'}
                  ios_backgroundColor="#E2E2E2"
                  onValueChange={setNonContact}
                  value={nonContact}
                />
              </View>

            </View>
          </ScrollView>

          {/* Bottom Tab Bar */}
          {renderBottomTabBar('cart')}
        </View>
      </SafeAreaView>
    );
  };

  // 6. Payment Screen
  const renderPaymentScreen = () => {
    return (
      <SafeAreaView style={tw`flex-1 bg-[#F6F5F5]`}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={tw`flex-1`}
        >
          <View style={tw`flex-1 px-5 justify-between`}>
            {/* Header row */}
            <View style={tw`flex-row items-center py-3.5 gap-4`}>
              <ScaleButton onPress={() => navigateTo('Checkout')} style={tw`w-11 h-11 justify-center items-center`}>
                <Ionicons name="chevron-back" size={24} color="#2D0C57" />
              </ScaleButton>
              <Text style={tw`text-[22px] font-bold text-[#2D0C57]`}>Credit / Debit card</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={tw`flex-1 mt-3`}>
              
              {/* Credit card graphic preview */}
              <View style={tw`w-full h-[190px] mb-2.5`}>
                <View style={tw`w-full h-full rounded-2xl bg-[#7203FF] p-6 justify-between relative overflow-hidden`}>
                  <View style={[tw`absolute w-[300px] h-[300px] rounded-full bg-[rgba(255,255,255,0.05)]`, { top: -150, right: -50 }]} />
                  <View style={[tw`absolute w-[300px] h-[300px] rounded-full bg-[rgba(255,255,255,0.03)]`, { bottom: -150, left: -50 }]} />
                  
                  <View style={tw`flex-row justify-between items-center`}>
                    {/* Gold chip mockup */}
                    <View style={tw`w-9.5 h-7 rounded bg-[#FFB63D] relative overflow-hidden`}>
                      <View style={tw`absolute top-1/2 w-full h-[1px] bg-[rgba(0,0,0,0.15)]`} />
                      <View style={tw`absolute left-1/2 h-full w-[1px] bg-[rgba(0,0,0,0.15)]`} />
                    </View>

                    {/* Mastercard circles */}
                    <View style={tw`relative w-11 h-7 justify-center`}>
                      <View style={[tw`w-6 h-6 rounded-full absolute`, { backgroundColor: '#EB001B', zIndex: 2 }]} />
                      <View style={[tw`w-6 h-6 rounded-full absolute`, { backgroundColor: '#F79E1B', right: 0, opacity: 0.85 }]} />
                    </View>
                  </View>

                  <Text style={[tw`text-white text-xl font-bold tracking-widest my-3.5`, { fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace' }]}>
                    {cardNumber || '4747 4747 4747 4747'}
                  </Text>

                  <View style={tw`flex-row justify-between`}>
                    <View>
                      <Text style={tw`text-[8px] text-[rgba(255,255,255,0.6)] tracking-wider mb-0.5`}>CARD HOLDER</Text>
                      <Text style={tw`text-xs font-semibold text-white`}>{cardHolder.toUpperCase() || 'ALEXANDRA SMITH'}</Text>
                    </View>
                    <View style={tw`items-end`}>
                      <Text style={tw`text-[8px] text-[rgba(255,255,255,0.6)] tracking-wider mb-0.5`}>EXPIRES</Text>
                      <Text style={tw`text-xs font-semibold text-white`}>{cardExpiry || '07/21'}</Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Photo Card Scanner Button */}
              <ScaleButton 
                style={tw`h-14 border border-dashed border-[#D9D0E3] bg-white rounded-lg justify-center items-center mb-4`}
                onPress={handleCameraScan}
              >
                <Feather name="camera" size={24} color="#9586A8" />
              </ScaleButton>

              {/* Card input forms */}
              <View style={tw`gap-4`}>
                
                {/* Holder Name */}
                <View style={tw`gap-2`}>
                  <Text style={tw`text-sm font-medium text-[#9586A8]`}>Name on card</Text>
                  <TextInput
                    style={tw`h-12 rounded-lg border border-[#D9D0E3] bg-white px-4 text-[15px] text-[#2D0C57]`}
                    placeholder="Alexandra Smith"
                    placeholderTextColor="#9586A8"
                    value={cardHolder}
                    onChangeText={setCardHolder}
                  />
                </View>

                {/* Card Number */}
                <View style={tw`gap-2`}>
                  <Text style={tw`text-sm font-medium text-[#9586A8]`}>Card number</Text>
                  <View style={tw`flex-row items-center bg-white rounded-lg border border-[#D9D0E3] h-12`}>
                    <TextInput
                      style={tw`flex-1 h-full px-4 text-[15px] text-[#2D0C57]`}
                      placeholder="4747 4747 4747 4747"
                      placeholderTextColor="#9586A8"
                      keyboardType="numeric"
                      value={cardNumber}
                      onChangeText={handleCardNumberChange}
                    />
                    <View style={[tw`relative w-11 h-7 justify-center`, { width: 30, height: 18, marginRight: 12 }]}>
                      <View style={[tw`w-6 h-6 rounded-full absolute`, { width: 14, height: 14, backgroundColor: '#EB001B', zIndex: 2 }]} />
                      <View style={[tw`w-6 h-6 rounded-full absolute`, { width: 14, height: 14, backgroundColor: '#F79E1B', right: 0, opacity: 0.85 }]} />
                    </View>
                  </View>
                </View>

                {/* Expiry & CVC */}
                <View style={tw`flex-row gap-4`}>
                  <View style={[tw`gap-2`, { flex: 1.2 }]}>
                    <Text style={tw`text-sm font-medium text-[#9586A8]`}>Expiry date</Text>
                    <TextInput
                      style={tw`h-12 rounded-lg border border-[#D9D0E3] bg-white px-4 text-[15px] text-[#2D0C57]`}
                      placeholder="MM/YY"
                      placeholderTextColor="#9586A8"
                      keyboardType="numeric"
                      value={cardExpiry}
                      onChangeText={handleExpiryChange}
                    />
                  </View>

                  <View style={[tw`gap-2`, { flex: 1 }]}>
                    <Text style={tw`text-sm font-medium text-[#9586A8]`}>CVC</Text>
                    <View style={tw`flex-row items-center bg-white rounded-lg border border-[#D9D0E3] h-12`}>
                      <TextInput
                        style={tw`flex-1 h-full px-4 text-[15px] text-[#2D0C57]`}
                        placeholder="123"
                        placeholderTextColor="#9586A8"
                        keyboardType="numeric"
                        secureTextEntry={true}
                        value={cardCvc}
                        onChangeText={handleCvcChange}
                      />
                      <Feather name="lock" size={16} color="#9586A8" style={tw`mr-3`} />
                    </View>
                  </View>
                </View>

                {/* Button Save */}
                <ScaleButton 
                  style={tw`w-full h-14 bg-[#0BCE83] rounded-lg justify-center items-center mt-3 mb-10`}
                  onPress={savePaymentCard}
                >
                  <Text style={tw`text-white text-[15px] font-semibold tracking-wider`}>USE THIS CARD</Text>
                </ScaleButton>

              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  };

  // 7. Profile Screen
  const renderProfileScreen = () => {
    const cardMask = savedCardNumber ? savedCardNumber.split(' ') : ['4747'];
    const lastFour = cardMask[cardMask.length - 1] || '4747';

    return (
      <SafeAreaView style={tw`flex-1 bg-[#F6F5F5]`}>
        <View style={tw`flex-1 px-5 justify-between`}>
          <ScrollView showsVerticalScrollIndicator={false} style={tw`flex-1`}>
            
            {/* Profile Header card */}
            <View style={tw`items-center py-7.5 border-b border-[#D9D0E3] mb-5`}>
              <View style={tw`w-[90px] h-[90px] rounded-full bg-[#E5E0F2] justify-center items-center mb-4 border-2 border-white shadow-md`}>
                <Text style={tw`text-[32px] font-bold text-[#7203FF]`}>AS</Text>
              </View>
              <Text style={tw`text-[22px] font-bold text-[#2D0C57] mb-1`}>{cardHolder}</Text>
              <Text style={tw`text-sm text-[#9586A8]`}>alexandra.smith@example.com</Text>
            </View>

            {/* Profile menu list */}
            <View style={tw`bg-white rounded-xl px-4 shadow-sm mb-7.5`}>
              {/* Option: Orders */}
              <ScaleButton 
                style={tw`w-full bg-transparent`} 
                onPress={() => Alert.alert('Commandes', 'Aucune commande passée pour le moment.')}
              >
                <View style={tw`flex-row items-center w-full py-4 border-b border-[#F6F5F5]`}>
                  <Ionicons name="receipt-outline" size={22} color="#2D0C57" />
                  <Text style={tw`text-[15px] font-semibold text-[#2D0C57] ml-3.5`}>My Orders</Text>
                  <Ionicons name="chevron-forward" size={18} color="#9586A8" style={tw`ml-auto`} />
                </View>
              </ScaleButton>

              {/* Option: Address */}
              <ScaleButton 
                style={tw`w-full bg-transparent`} 
                onPress={() => Alert.alert('Adresse de livraison', 'Cēsu 31 k-2 9.st, SIA Chili, Rīga, LV-1012, Latvia')}
              >
                <View style={tw`flex-row items-center w-full py-4 border-b border-[#F6F5F5]`}>
                  <Ionicons name="location-outline" size={22} color="#2D0C57" />
                  <Text style={tw`text-[15px] font-semibold text-[#2D0C57] ml-3.5`}>Delivery Addresses</Text>
                  <Ionicons name="chevron-forward" size={18} color="#9586A8" style={tw`ml-auto`} />
                </View>
              </ScaleButton>

              {/* Option: Card */}
              <ScaleButton 
                style={tw`w-full bg-transparent`} 
                onPress={() => navigateTo('Payment')}
              >
                <View style={tw`flex-row items-center w-full py-4 border-b border-[#F6F5F5]`}>
                  <Ionicons name="card-outline" size={22} color="#2D0C57" />
                  <Text style={tw`text-[15px] font-semibold text-[#2D0C57] ml-3.5`}>Payment Method (**** {lastFour})</Text>
                  <Ionicons name="chevron-forward" size={18} color="#9586A8" style={tw`ml-auto`} />
                </View>
              </ScaleButton>

              {/* Option: Notifications */}
              <View style={tw`flex-row items-center justify-between py-4 border-b border-[#F6F5F5]`}>
                <View style={tw`flex-row items-center gap-3.5`}>
                  <Ionicons name="notifications-outline" size={22} color="#2D0C57" />
                  <Text style={tw`text-[15px] font-semibold text-[#2D0C57]`}>Enable Notifications</Text>
                </View>
                <Switch
                  trackColor={{ false: '#E2E2E2', true: '#E5E0F2' }}
                  thumbColor={nonContact ? '#7203FF' : '#FFFFFF'}
                  ios_backgroundColor="#E2E2E2"
                  onValueChange={setNonContact}
                  value={nonContact}
                />
              </View>

              {/* Option: Settings */}
              <ScaleButton 
                style={tw`w-full bg-transparent`} 
                onPress={() => Alert.alert('Paramètres', 'Paramètres de l\'application (Maquette)')}
              >
                <View style={tw`flex-row items-center w-full py-4 border-b border-[#F6F5F5]`}>
                  <Ionicons name="settings-outline" size={22} color="#2D0C57" />
                  <Text style={tw`text-[15px] font-semibold text-[#2D0C57] ml-3.5`}>Settings</Text>
                  <Ionicons name="chevron-forward" size={18} color="#9586A8" style={tw`ml-auto`} />
                </View>
              </ScaleButton>
            </View>

            {/* Logout button */}
            <ScaleButton 
              style={tw`w-full h-[52px] mb-10`} 
              onPress={() => {
                Alert.alert(
                  'Déconnexion', 
                  'Voulez-vous réinitialiser l\'application ?',
                  [
                    { text: 'Annuler', style: 'cancel' },
                    { text: 'Réinitialiser', onPress: () => {
                      setCartCount(0);
                      setCardHolder('Alexandra Smith');
                      setCardNumber('4747 4747 4747 4747');
                      setCardExpiry('07/21');
                      setCardCvc('474');
                      setSavedCardNumber('4747 4747 4747 4747');
                      navigateTo('Splash');
                    }}
                  ]
                );
              }}
            >
              <Text style={tw`text-[#FF4D6D] text-[15px] font-bold border-2 border-[#FF4D6D] rounded-lg w-full h-full text-center leading-[48px]`}>Log Out</Text>
            </ScaleButton>

          </ScrollView>

          {/* Bottom Tab Bar */}
          {renderBottomTabBar('profile')}
        </View>
      </SafeAreaView>
    );
  };

  // Bottom Navigation Bar rendering helper
  const renderBottomTabBar = (activeTab) => {
    return (
      <View style={tw`h-[60px] bg-white border-t border-[#D9D0E3] flex-row justify-around items-center -mx-5 pb-0`}>
        <ScaleButton
          style={tw`w-[60px] h-full justify-center items-center`}
          onPress={() => {
            if (currentScreen !== 'Categories' && currentScreen !== 'ProductsList') {
              navigateTo('Categories');
            }
          }}
        >
          <Ionicons 
            name={activeTab === 'categories' ? "grid" : "grid-outline"} 
            size={24} 
            color={activeTab === 'categories' ? "#7203FF" : "#9586A8"} 
          />
        </ScaleButton>

        <ScaleButton
          style={tw`w-[60px] h-full justify-center items-center`}
          onPress={() => navigateTo('Checkout')}
        >
          <View style={tw`relative justify-center items-center w-11 h-11`}>
            <Ionicons 
              name={activeTab === 'cart' ? "cart" : "cart-outline"} 
              size={24} 
              color={activeTab === 'cart' ? "#7203FF" : "#9586A8"} 
            />
            {cartCount > 0 && (
              <Animated.View style={[tw`absolute top-0.5 right-0.5 bg-[#0BCE83] min-w-[18px] h-[18px] rounded-full justify-center items-center border-2 border-white px-0.5`, { transform: [{ scale: badgeScale }] }]}>
                <Text style={tw`text-white text-[9px] font-bold`}>{cartCount}</Text>
              </Animated.View>
            )}
          </View>
        </ScaleButton>

        <ScaleButton
          style={tw`w-[60px] h-full justify-center items-center`}
          onPress={() => navigateTo('Profile')}
        >
          <Ionicons 
            name={activeTab === 'profile' ? "person" : "person-outline"} 
            size={24} 
            color={activeTab === 'profile' ? "#7203FF" : "#9586A8"} 
          />
        </ScaleButton>
      </View>
    );
  };

  return (
    <View style={tw`flex-1 bg-[#F6F5F5]`}>
      <StatusBar barStyle={currentScreen === 'Splash' ? 'light-content' : 'dark-content'} />
      
      {/* Animated layout wrapper for screen transitions */}
      <Animated.View style={{ flex: 1, opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
        {renderScreen()}
      </Animated.View>

      {/* Welcome & Confetti Overlay */}
      {showWelcome && (
        <Animated.View style={[tw`absolute top-0 left-0 right-0 bottom-0 bg-[rgba(45,12,87,0.45)] justify-center items-center z-[9999]`, { opacity: welcomeFade }]}>
          {/* Confetti particles */}
          {confettiParticles.map((p, idx) => (
            <Animated.View
              key={idx}
              style={[
                tw`absolute`,
                {
                  left: p.x,
                  top: p.y,
                  width: p.size,
                  height: p.size,
                  borderRadius: p.shape === 'circle' ? p.size / 2 : 2,
                  backgroundColor: p.color,
                  transform: [
                    { rotate: p.rot.interpolate({ inputRange: [-360, 360], outputRange: ['-360deg', '360deg'] }) },
                    { rotateX: `${p.tilt}deg` }
                  ]
                }
              ]}
            />
          ))}

          {/* Welcome Card */}
          <Animated.View style={[tw`bg-white rounded-3xl p-7.5 w-[85%] items-center shadow-2xl`, { transform: [{ scale: welcomeScale }] }]}>
            <View style={tw`w-18 h-18 rounded-full bg-[#E5E0F2] justify-center items-center mb-5`}>
              <Ionicons name="sparkles" size={32} color="#7203FF" />
            </View>
            <Text style={tw`text-[24px] font-bold text-[#2D0C57] mb-2.5 text-center`}>Bienvenue ! 🌟</Text>
            <Text style={tw`text-[15px] text-[#9586A8] leading-[22px] text-center`}>
              Bienvenue chez Grocery Express. Vos produits frais livrés en un instant !
            </Text>
          </Animated.View>
        </Animated.View>
      )}
    </View>
  );
}
