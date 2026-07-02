import React, { useState, useRef } from 'react';
import {
  StyleSheet,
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
   Tactile Spring Scale Button Component (Haptic Animation - Optimized for fluid feedback)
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
  
  // Transition Animation States (Optimized to swap instantly and run fluid entry transitions)
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  // Welcome Overlay & Confetti Animation States
  const [showWelcome, setShowWelcome] = useState(false);
  const welcomeFade = useRef(new Animated.Value(0)).current;
  const welcomeScale = useRef(new Animated.Value(0.8)).current;

  // Custom Confetti System Particles (45 particles with animated XY values)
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

  // Handle Dynamic Screen Navigation (Instant swap to remove delay, with fluid entry animations)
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
     SCREENS RENDERING FUNCTIONS
     ========================================================================== */

  // 1. Splash Screen
  const renderSplashScreen = () => {
    return (
      <View style={styles.splashContainer}>
        {/* Upper Purple Area with waves */}
        <View style={styles.splashHeaderBackground}>
          <View style={[styles.splashWave, styles.splashWave1]} />
          <View style={[styles.splashWave, styles.splashWave2]} />
          
          <View style={styles.splashLogoCircle}>
            <Text style={styles.splashLogoText}>D</Text>
          </View>
        </View>

        {/* Lower Content Card */}
        <View style={styles.splashCard}>
          <View style={styles.splashIconCircle}>
            <Feather name="box" size={36} color="#2D0C57" />
          </View>
          
          <Text style={styles.splashTitle}>Non-Contact Deliveries</Text>
          
          <Text style={styles.splashDesc}>
            When placing an order, select the option “Contactless delivery” and the courier will leave your order at the door.
          </Text>

          <ScaleButton 
            style={styles.btnPrimary} 
            onPress={triggerConfettiAndWelcome}
          >
            <Text style={styles.btnPrimaryText}>ORDER NOW</Text>
          </ScaleButton>

          <ScaleButton 
            style={styles.btnText} 
            onPress={() => Alert.alert('Figma Replication', 'Expo Go Application Prototype')}
          >
            <Text style={styles.btnTextLabel}>DISMISS</Text>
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
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.screenContainer}>
          <Text style={styles.screenMainTitle}>Categories</Text>

          {/* Search bar */}
          <View style={styles.searchContainer}>
            <Feather name="search" size={20} color="#9586A8" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search"
              placeholderTextColor="#9586A8"
              value={searchCategory}
              onChangeText={setSearchCategory}
            />
          </View>

          {/* Categories Grid */}
          <ScrollView contentContainerStyle={styles.categoriesGrid} showsVerticalScrollIndicator={false}>
            {filteredCategories.map((item) => (
              <ScaleButton
                key={item.id}
                style={styles.categoryCard}
                onPress={() => {
                  setSelectedCategoryId(item.id);
                  navigateTo('ProductsList');
                }}
              >
                <View style={{ width: '100%' }}>
                  <Image source={item.img} style={styles.categoryCardImg} resizeMode="cover" />
                  <View style={styles.categoryCardInfo}>
                    <Text style={styles.categoryCardTitle}>{item.title}</Text>
                    <Text style={styles.categoryCardCount}>({item.count})</Text>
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

  // 3. Products List Screen (Generic list for Vegetables, Fruits, Bread, Sweets)
  const renderProductsListScreen = () => {
    // Filter catalog based on selected category id
    const products = PRODUCT_CATALOG.filter(p => p.category === selectedCategoryId);
    
    // Filter search text
    const filteredProducts = products.filter(p =>
      p.name.toLowerCase().includes(searchProduct.toLowerCase())
    );

    // Get display title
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
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.screenContainer}>
          {/* Header row */}
          <View style={styles.headerRow}>
            <ScaleButton onPress={() => navigateTo('Categories')} style={styles.backButton}>
              <Ionicons name="chevron-back" size={24} color="#2D0C57" />
            </ScaleButton>
            <Text style={styles.headerTitle}>{getCategoryDisplayTitle()}</Text>
          </View>

          {/* Search bar */}
          <View style={styles.searchContainer}>
            <Feather name="search" size={20} color="#9586A8" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search"
              placeholderTextColor="#9586A8"
              value={searchProduct}
              onChangeText={setSearchProduct}
            />
          </View>

          {/* Horizontal Pills Scroll (For display mockup context) */}
          {selectedCategoryId === 'vegetables' && (
            <View style={{ height: 46, marginBottom: 12 }}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillsScrollContainer}>
                <ScaleButton style={[styles.pill, styles.pillActive]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="checkmark" size={14} color="#7203FF" style={{ marginRight: 6 }} />
                    <Text style={[styles.pillText, styles.pillTextActive]}>Cabbage and lettuce (14)</Text>
                  </View>
                </ScaleButton>
                <View style={styles.pill}><Text style={styles.pillText}>Cucumbers and tomatoes (10)</Text></View>
                <View style={styles.pill}><Text style={styles.pillText}>Onions and garlic (8)</Text></View>
                <View style={styles.pill}><Text style={styles.pillText}>Peppers (7)</Text></View>
              </ScrollView>
            </View>
          )}

          {/* Product list */}
          <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
            <View style={styles.productsList}>
              {filteredProducts.map((item) => (
                <ScaleButton
                  key={item.id}
                  style={styles.productRowCard}
                  onPress={() => {
                    setSelectedProductId(item.id);
                    navigateTo('ItemDetail');
                  }}
                >
                  <View style={{ flexDirection: 'row', width: '100%', gap: 16 }}>
                    <Image source={item.img} style={styles.productRowImg} resizeMode="cover" />
                    <View style={styles.productRowInfo}>
                      <Text style={styles.productRowTitle}>{item.name}</Text>
                      <View style={styles.productRowPriceRow}>
                        <Text style={styles.productRowPriceVal}>{item.price}</Text>
                        <Text style={styles.productRowPriceUnit}> € / {item.unit}</Text>
                      </View>
                      
                      {/* Row of buttons */}
                      <View style={styles.productRowActions}>
                        <TouchableOpacity
                          style={[styles.btnActionLike, likedProducts[item.id] && styles.btnActionLikeActive]}
                          onPress={() => toggleLike(item.id)}
                        >
                          <Ionicons 
                            name={likedProducts[item.id] ? "heart" : "heart-outline"} 
                            size={20} 
                            color={likedProducts[item.id] ? "#ff4d6d" : "#9586A8"} 
                          />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.btnActionCart}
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
                <View style={{ paddingVertical: 40, alignItems: 'center' }}>
                  <Text style={{ color: '#9586A8', fontSize: 15 }}>Aucun produit trouvé</Text>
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

  // 4. Item Detail Screen (Generic for any selected product)
  const renderItemDetailScreen = () => {
    const product = PRODUCT_CATALOG.find(p => p.id === selectedProductId) || PRODUCT_CATALOG[0];

    return (
      <View style={styles.fullDetailContainer}>
        {/* Background / Hero Area */}
        <View style={styles.detailHeroBackground}>
          <Image source={product.img} style={styles.detailHeroImg} resizeMode="cover" />
          
          <ScaleButton onPress={() => navigateTo('ProductsList')} style={styles.backButtonDetail}>
            <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
          </ScaleButton>

          {/* Page Indicators mock */}
          <View style={styles.detailIndicators}>
            <View style={[styles.detailDot, styles.detailDotActive]} />
            <View style={styles.detailDot} />
            <View style={styles.detailDot} />
          </View>
        </View>

        {/* Sliding card */}
        <View style={styles.detailInfoCard}>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
            <Text style={styles.detailProductTitle}>{product.name}</Text>
            
            <View style={styles.detailPriceRow}>
              <Text style={styles.detailPriceVal}>{product.price}</Text>
              <Text style={styles.detailPriceUnit}> € / {product.unit}</Text>
            </View>
            <Text style={styles.detailWeightText}>{product.approx}</Text>

            <Text style={styles.detailSectionTitle}>{product.origin}</Text>
            <Text style={styles.detailDescText}>{product.desc}</Text>

            {/* Bottom Actions footer */}
            <View style={styles.detailFooterActions}>
              <TouchableOpacity
                style={[styles.detailBtnLike, likedProducts[product.id] && styles.detailBtnLikeActive]}
                onPress={() => toggleLike(product.id)}
              >
                <Ionicons 
                  name={likedProducts[product.id] ? "heart" : "heart-outline"} 
                  size={24} 
                  color={likedProducts[product.id] ? "#ff4d6d" : "#9586A8"} 
                />
              </TouchableOpacity>

              <ScaleButton
                style={[styles.btnPrimary, { flex: 1, marginTop: 0 }]}
                onPress={() => handleAddToCart(product.name)}
              >
                <Feather name="shopping-cart" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
                <Text style={styles.btnPrimaryText}>ADD TO CART</Text>
              </ScaleButton>
            </View>
          </ScrollView>
        </View>
      </View>
    );
  };

  // 5. Checkout Screen
  const renderCheckoutScreen = () => {
    // Mask Saved card text representation
    const cardMask = savedCardNumber ? savedCardNumber.split(' ') : ['4747'];
    const lastFour = cardMask[cardMask.length - 1] || '4747';

    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.screenContainer}>
          {/* Header row */}
          <View style={styles.headerRow}>
            <ScaleButton onPress={() => navigateTo('ProductsList')} style={styles.backButton}>
              <Ionicons name="chevron-back" size={24} color="#2D0C57" />
            </ScaleButton>
            <Text style={styles.headerTitle}>Checkout</Text>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1, marginTop: 12 }}>
            <View style={styles.checkoutSectionsWrapper}>
              
              {/* Payment Section */}
              <View style={styles.checkoutSection}>
                <View style={styles.checkoutSectionHeader}>
                  <Text style={styles.checkoutSectionTitle}>Payment method</Text>
                  <TouchableOpacity onPress={() => navigateTo('Payment')}>
                    <Text style={styles.checkoutChangeText}>CHANGE</Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.checkoutOptionRow}>
                  <Ionicons name="card-outline" size={24} color="#2D0C57" style={{ marginRight: 16 }} />
                  <Text style={styles.checkoutOptionLabel}>**** **** **** {lastFour}</Text>
                </View>
              </View>

              {/* Address Section */}
              <View style={styles.checkoutSection}>
                <View style={styles.checkoutSectionHeader}>
                  <Text style={styles.checkoutSectionTitle}>Delivery address</Text>
                  <TouchableOpacity onPress={() => Alert.alert('Adresse', 'Modification indisponible dans la maquette.')}>
                    <Text style={styles.checkoutChangeText}>CHANGE</Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.checkoutOptionRow}>
                  <Ionicons name="home-outline" size={24} color="#2D0C57" style={{ marginRight: 16, alignSelf: 'flex-start', marginTop: 2 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.addressName}>Alexandra Smith</Text>
                    <Text style={styles.addressDetails}>Cēsu 31 k-2 9.st, SIA Chili</Text>
                    <Text style={styles.addressDetails}>Rīga, LV-1012, Latvia</Text>
                  </View>
                </View>
              </View>

              {/* Delivery Options Section */}
              <View style={styles.checkoutSection}>
                <View style={styles.checkoutSectionHeader}>
                  <Text style={styles.checkoutSectionTitle}>Delivery options</Text>
                  <TouchableOpacity onPress={() => Alert.alert('Livraison', 'Option de livraison changée.')}>
                    <Text style={styles.checkoutChangeText}>CHANGE</Text>
                  </TouchableOpacity>
                </View>

                {/* Delivery options list */}
                <View style={styles.deliveryList}>
                  {/* Option 1: Pickup */}
                  <ScaleButton
                    style={styles.deliveryOptionItemScale}
                    onPress={() => setDeliveryOption('pickup')}
                  >
                    <View style={styles.deliveryOptionItemInner}>
                      <Ionicons name="location-outline" size={22} color={deliveryOption === 'pickup' ? '#2D0C57' : '#9586A8'} style={{ marginRight: 12 }} />
                      <Text style={[styles.deliveryOptionLabel, deliveryOption === 'pickup' && styles.deliveryOptionActive]}>I'll pick it up myself</Text>
                      {deliveryOption === 'pickup' && <Ionicons name="checkmark" size={20} color="#7203FF" />}
                    </View>
                  </ScaleButton>

                  {/* Option 2: Courier */}
                  <ScaleButton
                    style={styles.deliveryOptionItemScale}
                    onPress={() => setDeliveryOption('courier')}
                  >
                    <View style={styles.deliveryOptionItemInner}>
                      <MaterialCommunityIcons name="truck-delivery-outline" size={22} color={deliveryOption === 'courier' ? '#2D0C57' : '#9586A8'} style={{ marginRight: 12 }} />
                      <Text style={[styles.deliveryOptionLabel, deliveryOption === 'courier' && styles.deliveryOptionActive]}>By courier</Text>
                      {deliveryOption === 'courier' && <Ionicons name="checkmark" size={20} color="#7203FF" />}
                    </View>
                  </ScaleButton>

                  {/* Option 3: Drone */}
                  <ScaleButton
                    style={styles.deliveryOptionItemScale}
                    onPress={() => setDeliveryOption('drone')}
                  >
                    <View style={styles.deliveryOptionItemInner}>
                      <MaterialCommunityIcons name="drone" size={22} color={deliveryOption === 'drone' ? '#2D0C57' : '#9586A8'} style={{ marginRight: 12 }} />
                      <Text style={[styles.deliveryOptionLabel, deliveryOption === 'drone' && styles.deliveryOptionActive]}>By drone</Text>
                      {deliveryOption === 'drone' && <Ionicons name="checkmark" size={20} color="#7203FF" />}
                    </View>
                  </ScaleButton>
                </View>
              </View>

              {/* Toggle contactless */}
              <View style={styles.toggleRowContainer}>
                <Text style={styles.checkoutSectionTitle}>Non-contact-delivery</Text>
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
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <View style={styles.screenContainer}>
            {/* Header row */}
            <View style={styles.headerRow}>
              <ScaleButton onPress={() => navigateTo('Checkout')} style={styles.backButton}>
                <Ionicons name="chevron-back" size={24} color="#2D0C57" />
              </ScaleButton>
              <Text style={styles.headerTitle}>Credit / Debit card</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1, marginTop: 12 }}>
              
              {/* Credit card graphic preview */}
              <View style={styles.cardGraphicContainer}>
                <View style={styles.cardGraphicFace}>
                  <View style={[styles.cardWave, styles.cardWave1]} />
                  <View style={[styles.cardWave, styles.cardWave2]} />
                  
                  <View style={styles.cardGraphicTop}>
                    {/* Gold chip mockup */}
                    <View style={styles.cardGraphicChip}>
                      <View style={styles.chipInnerHorizontal} />
                      <View style={styles.chipInnerVertical} />
                    </View>

                    {/* Mastercard mini circles */}
                    <View style={styles.cardGraphicCircles}>
                      <View style={[styles.miniCircle, { backgroundColor: '#EB001B', zIndex: 2 }]} />
                      <View style={[styles.miniCircle, { backgroundColor: '#F79E1B', right: 0, opacity: 0.85 }]} />
                    </View>
                  </View>

                  <Text style={styles.cardGraphicNumber}>{cardNumber || '4747 4747 4747 4747'}</Text>

                  <View style={styles.cardGraphicBottom}>
                    <View>
                      <Text style={styles.cardGraphicLabel}>CARD HOLDER</Text>
                      <Text style={styles.cardGraphicValue}>{cardHolder.toUpperCase() || 'ALEXANDRA SMITH'}</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={styles.cardGraphicLabel}>EXPIRES</Text>
                      <Text style={styles.cardGraphicValue}>{cardExpiry || '07/21'}</Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Photo Card Scanner Button */}
              <ScaleButton 
                style={styles.btnScanner}
                onPress={handleCameraScan}
              >
                <Feather name="camera" size={24} color="#9586A8" />
              </ScaleButton>

              {/* Card input forms */}
              <View style={styles.paymentForm}>
                
                {/* Holder Name */}
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Name on card</Text>
                  <TextInput
                    style={styles.fieldInput}
                    placeholder="Alexandra Smith"
                    placeholderTextColor="#9586A8"
                    value={cardHolder}
                    onChangeText={setCardHolder}
                  />
                </View>

                {/* Card Number */}
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Card number</Text>
                  <View style={styles.fieldInputWithIconWrapper}>
                    <TextInput
                      style={[styles.fieldInput, { flex: 1 }]}
                      placeholder="4747 4747 4747 4747"
                      placeholderTextColor="#9586A8"
                      keyboardType="numeric"
                      value={cardNumber}
                      onChangeText={handleCardNumberChange}
                    />
                    {/* Mastercard overlap indicators */}
                    <View style={[styles.cardGraphicCircles, { width: 30, height: 18, marginRight: 12 }]}>
                      <View style={[styles.miniCircle, { width: 14, height: 14, backgroundColor: '#EB001B', zIndex: 2 }]} />
                      <View style={[styles.miniCircle, { width: 14, height: 14, backgroundColor: '#F79E1B', right: 0, opacity: 0.85 }]} />
                    </View>
                  </View>
                </View>

                {/* Expiry & CVC */}
                <View style={styles.twoColumnRow}>
                  <View style={[styles.fieldGroup, { flex: 1.2 }]}>
                    <Text style={styles.fieldLabel}>Expiry date</Text>
                    <TextInput
                      style={styles.fieldInput}
                      placeholder="MM/YY"
                      placeholderTextColor="#9586A8"
                      keyboardType="numeric"
                      value={cardExpiry}
                      onChangeText={handleExpiryChange}
                    />
                  </View>

                  <View style={[styles.fieldGroup, { flex: 1 }]}>
                    <Text style={styles.fieldLabel}>CVC</Text>
                    <View style={styles.fieldInputWithIconWrapper}>
                      <TextInput
                        style={[styles.fieldInput, { flex: 1 }]}
                        placeholder="123"
                        placeholderTextColor="#9586A8"
                        keyboardType="numeric"
                        secureTextEntry={true}
                        value={cardCvc}
                        onChangeText={handleCvcChange}
                      />
                      <Feather name="lock" size={16} color="#9586A8" style={{ marginRight: 12 }} />
                    </View>
                  </View>
                </View>

                {/* Button Save */}
                <ScaleButton 
                  style={styles.btnPrimary}
                  onPress={savePaymentCard}
                >
                  <Text style={styles.btnPrimaryText}>USE THIS CARD</Text>
                </ScaleButton>

              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  };

  // 7. Profile Screen (fully interactive screen)
  const renderProfileScreen = () => {
    const cardMask = savedCardNumber ? savedCardNumber.split(' ') : ['4747'];
    const lastFour = cardMask[cardMask.length - 1] || '4747';

    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.screenContainer}>
          <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
            
            {/* Profile Header card */}
            <View style={styles.profileHeader}>
              <View style={styles.profileAvatarContainer}>
                <Text style={styles.profileAvatarText}>AS</Text>
              </View>
              <Text style={styles.profileName}>{cardHolder}</Text>
              <Text style={styles.profileEmail}>alexandra.smith@example.com</Text>
            </View>

            {/* Profile menu list */}
            <View style={styles.profileMenuContainer}>
              {/* Option: Orders */}
              <ScaleButton 
                style={styles.profileMenuItemScale} 
                onPress={() => Alert.alert('Commandes', 'Aucune commande passée pour le moment.')}
              >
                <View style={styles.profileMenuItemInner}>
                  <Ionicons name="receipt-outline" size={22} color="#2D0C57" />
                  <Text style={styles.profileMenuItemText}>My Orders</Text>
                  <Ionicons name="chevron-forward" size={18} color="#9586A8" style={{ marginLeft: 'auto' }} />
                </View>
              </ScaleButton>

              {/* Option: Address */}
              <ScaleButton 
                style={styles.profileMenuItemScale} 
                onPress={() => Alert.alert('Adresse de livraison', 'Cēsu 31 k-2 9.st, SIA Chili, Rīga, LV-1012, Latvia')}
              >
                <View style={styles.profileMenuItemInner}>
                  <Ionicons name="location-outline" size={22} color="#2D0C57" />
                  <Text style={styles.profileMenuItemText}>Delivery Addresses</Text>
                  <Ionicons name="chevron-forward" size={18} color="#9586A8" style={{ marginLeft: 'auto' }} />
                </View>
              </ScaleButton>

              {/* Option: Card */}
              <ScaleButton 
                style={styles.profileMenuItemScale} 
                onPress={() => navigateTo('Payment')}
              >
                <View style={styles.profileMenuItemInner}>
                  <Ionicons name="card-outline" size={22} color="#2D0C57" />
                  <Text style={styles.profileMenuItemText}>Payment Method (**** {lastFour})</Text>
                  <Ionicons name="chevron-forward" size={18} color="#9586A8" style={{ marginLeft: 'auto' }} />
                </View>
              </ScaleButton>

              {/* Option: Notifications */}
              <View style={styles.profileMenuItem}>
                <View style={styles.profileMenuLeft}>
                  <Ionicons name="notifications-outline" size={22} color="#2D0C57" />
                  <Text style={styles.profileMenuItemText}>Enable Notifications</Text>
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
                style={styles.profileMenuItemScale} 
                onPress={() => Alert.alert('Paramètres', 'Paramètres de l\'application (Maquette)')}
              >
                <View style={styles.profileMenuItemInner}>
                  <Ionicons name="settings-outline" size={22} color="#2D0C57" />
                  <Text style={styles.profileMenuItemText}>Settings</Text>
                  <Ionicons name="chevron-forward" size={18} color="#9586A8" style={{ marginLeft: 'auto' }} />
                </View>
              </ScaleButton>
            </View>

            {/* Logout button */}
            <ScaleButton 
              style={styles.btnLogOutScale} 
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
              <Text style={styles.btnLogOutText}>Log Out</Text>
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
      <View style={styles.bottomNavContainer}>
        <ScaleButton
          style={styles.navItemScale}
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
          style={styles.navItemScale}
          onPress={() => navigateTo('Checkout')}
        >
          <View style={styles.badgeWrapper}>
            <Ionicons 
              name={activeTab === 'cart' ? "cart" : "cart-outline"} 
              size={24} 
              color={activeTab === 'cart' ? "#7203FF" : "#9586A8"} 
            />
            {cartCount > 0 && (
              <Animated.View style={[styles.cartBadge, { transform: [{ scale: badgeScale }] }]}>
                <Text style={styles.cartBadgeText}>{cartCount}</Text>
              </Animated.View>
            )}
          </View>
        </ScaleButton>

        <ScaleButton
          style={styles.navItemScale}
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
    <View style={styles.appContainer}>
      <StatusBar barStyle={currentScreen === 'Splash' ? 'light-content' : 'dark-content'} />
      
      {/* Animated layout wrapper for screen transitions */}
      <Animated.View style={{ flex: 1, opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
        {renderScreen()}
      </Animated.View>

      {/* Welcome & Confetti Overlay */}
      {showWelcome && (
        <Animated.View style={[styles.welcomeOverlay, { opacity: welcomeFade }]}>
          {/* Confetti particles */}
          {confettiParticles.map((p, idx) => (
            <Animated.View
              key={idx}
              style={[
                styles.confettiParticle,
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
          <Animated.View style={[styles.welcomeCard, { transform: [{ scale: welcomeScale }] }]}>
            <View style={styles.welcomeCardIconCircle}>
              <Ionicons name="sparkles" size={32} color="#7203FF" />
            </View>
            <Text style={styles.welcomeCardTitle}>Bienvenue ! 🌟</Text>
            <Text style={styles.welcomeCardText}>
              Bienvenue chez Grocery Express. Vos produits frais livrés en un instant !
            </Text>
          </Animated.View>
        </Animated.View>
      )}
    </View>
  );
}

/* ==========================================================================
   STYLESHEET STYLING SECTION
   ========================================================================== */
const styles = StyleSheet.create({
  appContainer: {
    flex: 1,
    backgroundColor: '#F6F5F5',
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#F6F5F5',
  },
  screenContainer: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: 'space-between',
  },

  /* Common Headers */
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 16,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2D0C57',
  },
  screenMainTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2D0C57',
    marginTop: 20,
    marginBottom: 10,
  },

  /* Primary Button Styling */
  btnPrimary: {
    width: '100%',
    height: 56,
    backgroundColor: '#0BCE83',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
    shadowColor: '#0BCE83',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  btnPrimaryText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  btnText: {
    width: '100%',
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  btnTextLabel: {
    color: '#9586A8',
    fontSize: 15,
    fontWeight: '600',
  },

  /* Common Search Bar Input */
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#D9D0E3',
    height: 48,
    paddingHorizontal: 16,
    marginVertical: 12,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#2D0C57',
  },

  /* Bottom Nav Navigation Bar */
  bottomNavContainer: {
    height: 60,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#D9D0E3',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: Platform.OS === 'ios' ? 10 : 0,
    marginHorizontal: -20,
  },
  navItemScale: {
    width: 60,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeWrapper: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    width: 44,
    height: 44,
  },
  cartBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: '#0BCE83',
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    paddingHorizontal: 2,
  },
  cartBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },

  /* ==========================================================================
     1. SPLASH SCREEN STYLES
     ========================================================================== */
  splashContainer: {
    flex: 1,
    backgroundColor: '#F6F5F5',
  },
  splashHeaderBackground: {
    flex: 1.2,
    backgroundColor: '#A259FF',
    justifyContent: 'center',
    paddingHorizontal: 30,
    position: 'relative',
    overflow: 'hidden',
  },
  splashWave: {
    position: 'absolute',
    width: SCREEN_WIDTH * 2,
    height: SCREEN_WIDTH * 2,
    borderRadius: SCREEN_WIDTH * 0.8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  splashWave1: {
    top: -SCREEN_WIDTH * 0.9,
    left: -SCREEN_WIDTH * 0.5,
  },
  splashWave2: {
    top: -SCREEN_WIDTH * 0.85,
    left: -SCREEN_WIDTH * 0.4,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  splashLogoCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#E5E0F2',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
    marginTop: 20,
  },
  splashLogoText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#7203FF',
  },
  splashCard: {
    backgroundColor: '#F6F5F5',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingTop: 36,
    paddingHorizontal: 30,
    paddingBottom: 34,
    alignItems: 'center',
    marginTop: -20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  splashIconCircle: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  splashTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2D0C57',
    textAlign: 'center',
    lineHeight: 34,
    marginBottom: 16,
  },
  splashDesc: {
    fontSize: 15,
    color: '#9586A8',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 28,
  },

  /* ==========================================================================
     2. CATEGORIES SCREEN STYLES
     ========================================================================== */
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  categoryCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D9D0E3',
    borderRadius: 8,
    width: '47%',
    marginBottom: 16,
    overflow: 'hidden',
  },
  categoryCardImg: {
    width: '100%',
    height: 110,
    backgroundColor: '#F8F9FA',
  },
  categoryCardInfo: {
    padding: 12,
    width: '100%',
  },
  categoryCardTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2D0C57',
    marginBottom: 4,
  },
  categoryCardCount: {
    fontSize: 12,
    color: '#9586A8',
  },

  /* ==========================================================================
     3. PRODUCTS SCREEN STYLES
     ========================================================================== */
  pillsScrollContainer: {
    paddingLeft: 4,
    paddingRight: 20,
    alignItems: 'center',
    gap: 8,
  },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D9D0E3',
  },
  pillActive: {
    backgroundColor: '#E5E0F2',
    borderColor: 'transparent',
  },
  pillText: {
    color: '#9586A8',
    fontSize: 13,
    fontWeight: '500',
  },
  pillTextActive: {
    color: '#7203FF',
    fontWeight: '600',
  },
  productsList: {
    gap: 20,
    paddingBottom: 24,
  },
  productRowCard: {
    width: '100%',
    backgroundColor: 'transparent',
  },
  productRowImg: {
    width: 110,
    height: 100,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
  },
  productRowInfo: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  productRowTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#2D0C57',
  },
  productRowPriceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  productRowPriceVal: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D0C57',
  },
  productRowPriceUnit: {
    fontSize: 14,
    color: '#9586A8',
  },
  productRowActions: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 8,
  },
  btnActionLike: {
    width: 44,
    height: 44,
    borderWidth: 1,
    borderColor: '#D9D0E3',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnActionLikeActive: {
    backgroundColor: '#FFE5EC',
    borderColor: '#FF4D6D',
  },
  btnActionCart: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: '#0BCE83',
    justifyContent: 'center',
    alignItems: 'center',
  },

  /* ==========================================================================
     4. ITEM DETAILS STYLES
     ========================================================================== */
  fullDetailContainer: {
    flex: 1,
    backgroundColor: '#F6F5F5',
  },
  detailHeroBackground: {
    height: SCREEN_HEIGHT * 0.35,
    backgroundColor: '#ECF5EB',
    position: 'relative',
  },
  detailHeroImg: {
    width: '100%',
    height: '100%',
  },
  backButtonDetail: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 20,
    left: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailIndicators: {
    position: 'absolute',
    bottom: 24,
    left: '50%',
    transform: [{ translateX: -18 }],
    flexDirection: 'row',
    gap: 8,
  },
  detailDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  detailDotActive: {
    backgroundColor: '#FFFFFF',
    transform: [{ scale: 1.2 }],
  },
  detailInfoCard: {
    flex: 1,
    backgroundColor: '#F6F5F5',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: -20,
    paddingTop: 30,
    paddingHorizontal: 24,
  },
  detailProductTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2D0C57',
    marginBottom: 8,
  },
  detailPriceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 4,
  },
  detailPriceVal: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2D0C57',
  },
  detailPriceUnit: {
    fontSize: 18,
    color: '#9586A8',
  },
  detailWeightText: {
    fontSize: 15,
    color: '#0BCE83',
    fontWeight: '600',
    marginBottom: 20,
  },
  detailSectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D0C57',
    marginBottom: 10,
  },
  detailDescText: {
    fontSize: 14,
    color: '#9586A8',
    lineHeight: 22,
    marginBottom: 24,
  },
  detailFooterActions: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 10,
  },
  detailBtnLike: {
    width: 56,
    height: 56,
    borderWidth: 1,
    borderColor: '#D9D0E3',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailBtnLikeActive: {
    backgroundColor: '#FFE5EC',
    borderColor: '#FF4D6D',
  },

  /* ==========================================================================
     5. CHECKOUT SCREEN STYLES
     ========================================================================== */
  checkoutSectionsWrapper: {
    gap: 24,
    paddingBottom: 24,
  },
  checkoutSection: {
    gap: 12,
  },
  checkoutSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  checkoutSectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D0C57',
  },
  checkoutChangeText: {
    color: '#7203FF',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  checkoutOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  checkoutOptionLabel: {
    fontSize: 15,
    color: '#9586A8',
  },
  addressName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2D0C57',
    marginBottom: 2,
  },
  addressDetails: {
    fontSize: 14,
    color: '#9586A8',
  },
  deliveryList: {
    gap: 12,
  },
  deliveryOptionItemScale: {
    width: '100%',
    backgroundColor: 'transparent',
  },
  deliveryOptionItemInner: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    paddingVertical: 6,
  },
  deliveryOptionActive: {
    color: '#2D0C57',
    fontWeight: '600',
  },
  toggleRowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },

  /* ==========================================================================
     6. PAYMENT SCREEN STYLES
     ========================================================================== */
  cardGraphicContainer: {
    width: '100%',
    height: 190,
    marginBottom: 10,
  },
  cardGraphicFace: {
    width: '100%',
    height: '100%',
    borderRadius: 16,
    backgroundColor: '#7203FF',
    padding: 24,
    justifyContent: 'space-between',
    shadowColor: '#7203FF',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 6,
    position: 'relative',
    overflow: 'hidden',
  },
  cardWave: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  cardWave1: {
    top: -150,
    right: -50,
  },
  cardWave2: {
    bottom: -150,
    left: -50,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  cardGraphicTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardGraphicChip: {
    width: 38,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#FFB63D',
    position: 'relative',
    overflow: 'hidden',
  },
  chipInnerHorizontal: {
    position: 'absolute',
    top: '50%',
    width: '100%',
    height: 1,
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  chipInnerVertical: {
    position: 'absolute',
    left: '50%',
    height: '100%',
    width: 1,
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  cardGraphicCircles: {
    position: 'relative',
    width: 44,
    height: 28,
    justifyContent: 'center',
  },
  miniCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    position: 'absolute',
  },
  cardGraphicNumber: {
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 2,
    marginVertical: 14,
  },
  cardGraphicBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardGraphicLabel: {
    fontSize: 8,
    color: 'rgba(255, 255, 255, 0.6)',
    letterSpacing: 1,
    marginBottom: 2,
  },
  cardGraphicValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  btnScanner: {
    height: 56,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#D9D0E3',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  paymentForm: {
    gap: 16,
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#9586A8',
  },
  fieldInput: {
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D9D0E3',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    fontSize: 15,
    color: '#2D0C57',
  },
  fieldInputWithIconWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D9D0E3',
    height: 48,
  },
  twoColumnRow: {
    flexDirection: 'row',
    gap: 16,
  },

  /* ==========================================================================
     7. PROFILE SCREEN STYLES
     ========================================================================== */
  profileHeader: {
    alignItems: 'center',
    paddingVertical: 30,
    borderBottomWidth: 1,
    borderBottomColor: '#D9D0E3',
    marginBottom: 20,
  },
  profileAvatarContainer: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#E5E0F2',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#7203FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
  },
  profileAvatarText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#7203FF',
  },
  profileName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2D0C57',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    color: '#9586A8',
  },
  profileMenuContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    shadowColor: '#2D0C57',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 30,
  },
  profileMenuItemScale: {
    width: '100%',
    backgroundColor: 'transparent',
  },
  profileMenuItemInner: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F6F5F5',
  },
  profileMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F6F5F5',
  },
  profileMenuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  profileMenuItemText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2D0C57',
  },
  btnLogOutScale: {
    width: '100%',
    height: 52,
    marginBottom: 40,
  },
  btnLogOutText: {
    color: '#FF4D6D',
    fontSize: 15,
    fontWeight: '700',
    borderWidth: 1.5,
    borderColor: '#FF4D6D',
    borderRadius: 8,
    width: '100%',
    height: '100%',
    textAlign: 'center',
    textAlignVertical: 'center',
    lineHeight: 48,
  },

  /* ==========================================================================
     NEW WELCOME OVERLAY & CONFETTI STYLES
     ========================================================================== */
  welcomeOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(45, 12, 87, 0.45)', // Translucent purple tint
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  confettiParticle: {
    position: 'absolute',
  },
  welcomeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 30,
    width: '85%',
    alignItems: 'center',
    shadowColor: '#2D0C57',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  welcomeCardIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#E5E0F2',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  welcomeCardTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2D0C57',
    marginBottom: 10,
    textAlign: 'center',
  },
  welcomeCardText: {
    fontSize: 15,
    color: '#9586A8',
    lineHeight: 22,
    textAlign: 'center',
  },
});
