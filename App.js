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
  StyleSheet,
  Animated,
  Easing,
} from 'react-native';
import {
  Ionicons,
  Feather,
  MaterialCommunityIcons,
} from '@expo/vector-icons';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// ─── Color Palette ─────────────────────────────────────────────────────────
const C = {
  bg: '#F6F5F5',
  purple: '#7203FF',
  purpleLight: '#E5E0F2',
  dark: '#2D0C57',
  green: '#0BCE83',
  muted: '#9586A8',
  border: '#D9D0E3',
  white: '#FFFFFF',
  red: '#FF4D6D',
  splashPurple: '#A259FF',
};

// Master Product Catalog
const PRODUCT_CATALOG = [
  { id: 'lettuce', category: 'vegetables', name: 'Boston Lettuce', price: '1.10', unit: 'piece', approx: '~ 150 gr / piece', origin: 'Spain', img: require('./assets/boston_lettuce.png'), desc: 'Lettuce is an annual plant of the daisy family, Asteraceae. It is most often grown as a leaf vegetable, but sometimes for its stem and seeds. Lettuce is most often used for salads, although it is also seen in other kinds of food, such as soups, sandwiches and wraps; it can also be grilled.' },
  { id: 'cauliflower', category: 'vegetables', name: 'Purple Cauliflower', price: '1.85', unit: 'kg', approx: '~ 1 kg / piece', origin: 'France', img: require('./assets/purple_cauliflower.png'), desc: 'Purple cauliflower is a stunning colorful variety of cauliflower that tastes similar to white cauliflower but with a sweeter and nuttier flavor. It gets its vibrant purple color from anthocyanins, which are powerful antioxidants.' },
  { id: 'cabbage', category: 'vegetables', name: 'Savoy Cabbage', price: '1.45', unit: 'piece', approx: '~ 800 gr / piece', origin: 'Italy', img: require('./assets/savoy_cabbage.png'), desc: 'Savoy cabbage is a variety of the plant species Brassica oleracea. Savoy cabbage is round and has crinkled, emerald-green leaves. The leaves are tender and have a mild, sweet flavor, making them ideal for cooking or stuffing.' },
  { id: 'orange', category: 'fruits', name: 'Fresh Oranges', price: '2.20', unit: 'kg', approx: '~ 150 gr / piece', origin: 'Greece', img: require('./assets/fruits_category.png'), desc: 'Oranges are a type of low calorie, highly nutritious citrus fruit. As part of a healthy and varied diet, oranges contribute to strong, clear skin and can help lower a person\'s risk of many conditions.' },
  { id: 'croissant', category: 'bread', name: 'Golden Croissant', price: '1.50', unit: 'piece', approx: '~ 80 gr / piece', origin: 'France', img: require('./assets/bread_category.png'), desc: 'A croissant is a buttery, flaky, viennoiserie pastry named for its historical crescent shape. Croissants and other viennoiserie are made of a layered yeast-leavened dough.' },
  { id: 'chocolate', category: 'sweets', name: 'Chocolate Pralines', price: '3.80', unit: 'box', approx: '~ 250 gr / box', origin: 'Belgium', img: require('./assets/sweets_category.png'), desc: 'Belgian chocolate pralines are famous worldwide for their premium quality, rich filling, and elegant presentation. Made of a chocolate shell filled with soft hazelnut paste, ganache, or marzipan.' },
];

// ─── Scale-press animated button ────────────────────────────────────────────
const AnimatedTouch = Animated.createAnimatedComponent(TouchableOpacity);

const ScaleButton = ({ children, onPress, style, activeOpacity = 0.9 }) => {
  const scale = useRef(new Animated.Value(1)).current;
  const onPressIn = () => Animated.timing(scale, { toValue: 0.95, duration: 110, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  const onPressOut = () => Animated.spring(scale, { toValue: 1, velocity: 1.5, tension: 60, friction: 8, useNativeDriver: true }).start();
  return (
    <AnimatedTouch onPress={onPress} onPressIn={onPressIn} onPressOut={onPressOut} activeOpacity={activeOpacity} style={[style, { transform: [{ scale }] }]}>
      {children}
    </AnimatedTouch>
  );
};

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('Splash');
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const [showWelcome, setShowWelcome] = useState(false);
  const welcomeFade = useRef(new Animated.Value(0)).current;
  const welcomeScale = useRef(new Animated.Value(0.8)).current;

  const confettiParticles = useRef([...Array(45)].map(() => ({
    tx: new Animated.Value(0),
    ty: new Animated.Value(0),
    rot: new Animated.Value(0),
    color: ['#FFC107','#FF5722','#E91E63','#9C27B0','#3F51B5','#00BCD4','#4CAF50','#8BC34A'][Math.floor(Math.random()*8)],
    size: Math.random()*8+6,
    shape: ['circle','square'][Math.floor(Math.random()*2)],
    startX: Math.random() * SCREEN_WIDTH,
    startY: SCREEN_HEIGHT - 60,
  }))).current;

  const [selectedCategoryId, setSelectedCategoryId] = useState('vegetables');
  const [selectedProductId, setSelectedProductId] = useState('lettuce');
  const [cartCount, setCartCount] = useState(0);
  const [likedProducts, setLikedProducts] = useState({ lettuce:false, cauliflower:false, cabbage:false, orange:false, croissant:false, chocolate:false });
  const badgeScale = useRef(new Animated.Value(1)).current;
  const [deliveryOption, setDeliveryOption] = useState('drone');
  const [nonContact, setNonContact] = useState(true);
  const [cardHolder, setCardHolder] = useState('Alexandra Smith');
  const [cardNumber, setCardNumber] = useState('4747 4747 4747 4747');
  const [cardExpiry, setCardExpiry] = useState('07/21');
  const [cardCvc, setCardCvc] = useState('474');
  const [savedCardNumber, setSavedCardNumber] = useState('4747 4747 4747 4747');
  const [searchCategory, setSearchCategory] = useState('');
  const [searchProduct, setSearchProduct] = useState('');

  const navigateTo = (targetScreen) => {
    setCurrentScreen(targetScreen);
    fadeAnim.setValue(0);
    slideAnim.setValue(12);
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 45, friction: 9, useNativeDriver: true }),
    ]).start();
  };

  const triggerConfettiAndWelcome = () => {
    setShowWelcome(true);
    Animated.parallel([
      Animated.timing(welcomeFade, { toValue: 1, duration: 350, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.spring(welcomeScale, { toValue: 1, tension: 50, friction: 8, useNativeDriver: true }),
    ]).start();

    confettiParticles.forEach((p) => {
      p.tx.setValue(0);
      p.ty.setValue(0);
      p.rot.setValue(0);
      const targetTX = (Math.random() * SCREEN_WIDTH) - p.startX;
      const targetTY = -(p.startY - (Math.random() * (SCREEN_HEIGHT * 0.5) + SCREEN_HEIGHT * 0.15));
      const targetRot = Math.random() * 720 - 360;
      Animated.sequence([
        Animated.parallel([
          Animated.timing(p.tx, { toValue: targetTX, duration: 600+Math.random()*200, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.timing(p.ty, { toValue: targetTY, duration: 600+Math.random()*200, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.timing(p.rot, { toValue: targetRot, duration: 600+Math.random()*200, useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(p.tx, { toValue: targetTX+(Math.random()*120-60), duration: 1400+Math.random()*400, easing: Easing.linear, useNativeDriver: true }),
          Animated.timing(p.ty, { toValue: SCREEN_HEIGHT, duration: 1400+Math.random()*400, easing: Easing.in(Easing.quad), useNativeDriver: true }),
          Animated.timing(p.rot, { toValue: targetRot+Math.random()*360, duration: 1400+Math.random()*400, useNativeDriver: true }),
        ]),
      ]).start();
    });

    setTimeout(() => {
      Animated.timing(welcomeFade, { toValue: 0, duration: 350, easing: Easing.inOut(Easing.quad), useNativeDriver: true }).start(() => {
        setShowWelcome(false);
        navigateTo('Categories');
      });
    }, 2600);
  };

  const toggleLike = (id) => setLikedProducts(prev => ({ ...prev, [id]: !prev[id] }));

  const handleAddToCart = (name) => {
    setCartCount(prev => prev + 1);
    badgeScale.setValue(1);
    Animated.sequence([
      Animated.timing(badgeScale, { toValue: 1.35, duration: 140, useNativeDriver: true }),
      Animated.spring(badgeScale, { toValue: 1, tension: 60, friction: 8, useNativeDriver: true }),
    ]).start();
    Alert.alert('Succès', `${name} a été ajouté au panier.`);
  };

  const handleCardNumberChange = (text) => {
    let cleaned = text.replace(/[^0-9]/g, '');
    let formatted = '';
    for (let i = 0; i < cleaned.length; i++) { if (i > 0 && i % 4 === 0) formatted += ' '; formatted += cleaned[i]; }
    setCardNumber(formatted.slice(0, 19));
  };
  const handleExpiryChange = (text) => {
    let cleaned = text.replace(/[^0-9]/g, '');
    setCardExpiry((cleaned.length > 2 ? cleaned.slice(0,2)+'/'+cleaned.slice(2,4) : cleaned).slice(0,5));
  };
  const handleCvcChange = (text) => setCardCvc(text.replace(/[^0-9]/g,'').slice(0,3));

  const savePaymentCard = () => {
    if (cardNumber.replace(/\s+/g,'').length < 16) return Alert.alert('Erreur','Numéro de carte invalide.');
    if (cardExpiry.length < 5) return Alert.alert('Erreur',"Date d'expiration invalide.");
    if (cardCvc.length < 3) return Alert.alert('Erreur','CVC invalide.');
    setSavedCardNumber(cardNumber);
    Alert.alert('Succès','Carte enregistrée.');
    navigateTo('Checkout');
  };

  // ─── Bottom Tab Bar ───────────────────────────────────────────────────────
  const renderBottomTabBar = (active) => (
    <View style={s.tabBar}>
      <ScaleButton style={s.tabBtn} onPress={() => { if (currentScreen!=='Categories'&&currentScreen!=='ProductsList') navigateTo('Categories'); }}>
        <Ionicons name={active==='categories'?'grid':'grid-outline'} size={24} color={active==='categories'?C.purple:C.muted} />
      </ScaleButton>
      <ScaleButton style={s.tabBtn} onPress={() => navigateTo('Checkout')}>
        <View style={{ position:'relative', width:44, height:44, justifyContent:'center', alignItems:'center' }}>
          <Ionicons name={active==='cart'?'cart':'cart-outline'} size={24} color={active==='cart'?C.purple:C.muted} />
          {cartCount > 0 && (
            <Animated.View style={[s.badge, { transform:[{ scale: badgeScale }] }]}>
              <Text style={s.badgeText}>{cartCount}</Text>
            </Animated.View>
          )}
        </View>
      </ScaleButton>
      <ScaleButton style={s.tabBtn} onPress={() => navigateTo('Profile')}>
        <Ionicons name={active==='profile'?'person':'person-outline'} size={24} color={active==='profile'?C.purple:C.muted} />
      </ScaleButton>
    </View>
  );

  // ─── Splash ───────────────────────────────────────────────────────────────
  const renderSplash = () => (
    <View style={{ flex:1, backgroundColor:C.bg }}>
      <View style={{ flex:1.2, backgroundColor:C.splashPurple, justifyContent:'center', paddingHorizontal:30, overflow:'hidden' }}>
        <View style={{ position:'absolute', width:SCREEN_WIDTH*2, height:SCREEN_WIDTH*2, borderRadius:SCREEN_WIDTH*0.8, backgroundColor:'rgba(255,255,255,0.05)', top:-SCREEN_WIDTH*0.9, left:-SCREEN_WIDTH*0.5 }} />
        <View style={{ width:64, height:64, borderRadius:32, backgroundColor:C.purpleLight, justifyContent:'center', alignItems:'center', marginTop:20 }}>
          <Text style={{ fontSize:32, fontWeight:'bold', color:C.purple }}>D</Text>
        </View>
      </View>
      <View style={{ backgroundColor:C.bg, borderTopLeftRadius:30, borderTopRightRadius:30, paddingTop:36, paddingHorizontal:30, paddingBottom:32, alignItems:'center', marginTop:-5 }}>
        <View style={{ width:104, height:104, borderRadius:52, backgroundColor:C.white, justifyContent:'center', alignItems:'center', marginBottom:24 }}>
          <Feather name="box" size={36} color={C.dark} />
        </View>
        <Text style={{ fontSize:28, fontWeight:'bold', color:C.dark, textAlign:'center', lineHeight:34, marginBottom:16 }}>Non-Contact Deliveries</Text>
        <Text style={{ fontSize:15, color:C.muted, textAlign:'center', lineHeight:24, marginBottom:28 }}>When placing an order, select the option "Contactless delivery" and the courier will leave your order at the door.</Text>
        <ScaleButton style={s.btnGreen} onPress={triggerConfettiAndWelcome}>
          <Text style={s.btnGreenText}>ORDER NOW</Text>
        </ScaleButton>
        <ScaleButton style={s.btnGhost} onPress={() => Alert.alert('Figma Replication','Expo Go Prototype')}>
          <Text style={{ color:C.muted, fontSize:15, fontWeight:'600' }}>DISMISS</Text>
        </ScaleButton>
      </View>
    </View>
  );

  // ─── Categories ───────────────────────────────────────────────────────────
  const renderCategories = () => {
    const cats = [
      { id:'vegetables', title:'Vegetables', count:43, img:require('./assets/vegetables_category.png') },
      { id:'fruits', title:'Fruits', count:32, img:require('./assets/fruits_category.png') },
      { id:'bread', title:'Bread', count:22, img:require('./assets/bread_category.png') },
      { id:'sweets', title:'Sweets', count:56, img:require('./assets/sweets_category.png') },
    ].filter(c => c.title.toLowerCase().includes(searchCategory.toLowerCase()));

    return (
      <SafeAreaView style={s.screen}>
        <View style={s.screenInner}>
          <Text style={s.pageTitle}>Categories</Text>
          <View style={s.searchBar}>
            <Feather name="search" size={20} color={C.muted} style={{ marginRight:10 }} />
            <TextInput style={s.searchInput} placeholder="Search" placeholderTextColor={C.muted} value={searchCategory} onChangeText={setSearchCategory} />
          </View>
          <ScrollView contentContainerStyle={{ flexDirection:'row', flexWrap:'wrap', justifyContent:'space-between', paddingVertical:10 }} showsVerticalScrollIndicator={false}>
            {cats.map(item => (
              <ScaleButton key={item.id} style={s.catCard} onPress={() => { setSelectedCategoryId(item.id); navigateTo('ProductsList'); }}>
                <Image source={item.img} style={{ width:'100%', height:110, backgroundColor:'#f8f9fa' }} resizeMode="cover" />
                <View style={{ padding:12 }}>
                  <Text style={{ fontSize:15, fontWeight:'600', color:C.dark, marginBottom:4 }}>{item.title}</Text>
                  <Text style={{ fontSize:12, color:C.muted }}>({item.count})</Text>
                </View>
              </ScaleButton>
            ))}
          </ScrollView>
          {renderBottomTabBar('categories')}
        </View>
      </SafeAreaView>
    );
  };

  // ─── Products List ────────────────────────────────────────────────────────
  const renderProductsList = () => {
    const titles = { vegetables:'Vegetables', fruits:'Fruits', bread:'Bread', sweets:'Sweets' };
    const products = PRODUCT_CATALOG.filter(p => p.category===selectedCategoryId && p.name.toLowerCase().includes(searchProduct.toLowerCase()));
    return (
      <SafeAreaView style={s.screen}>
        <View style={s.screenInner}>
          <View style={s.headerRow}>
            <ScaleButton onPress={() => navigateTo('Categories')} style={s.backBtn}>
              <Ionicons name="chevron-back" size={24} color={C.dark} />
            </ScaleButton>
            <Text style={s.pageTitle2}>{titles[selectedCategoryId]}</Text>
          </View>
          <View style={s.searchBar}>
            <Feather name="search" size={20} color={C.muted} style={{ marginRight:10 }} />
            <TextInput style={s.searchInput} placeholder="Search" placeholderTextColor={C.muted} value={searchProduct} onChangeText={setSearchProduct} />
          </View>
          {selectedCategoryId==='vegetables' && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ height:46, marginBottom:12 }} contentContainerStyle={{ paddingLeft:4, paddingRight:20, alignItems:'center', gap:8 }}>
              <View style={s.pillActive}><Ionicons name="checkmark" size={14} color={C.purple} /><Text style={s.pillActiveText}> Cabbage and lettuce (14)</Text></View>
              <View style={s.pill}><Text style={s.pillText}>Cucumbers and tomatoes (10)</Text></View>
              <View style={s.pill}><Text style={s.pillText}>Onions and garlic (8)</Text></View>
              <View style={s.pill}><Text style={s.pillText}>Peppers (7)</Text></View>
            </ScrollView>
          )}
          <ScrollView showsVerticalScrollIndicator={false} style={{ flex:1 }}>
            <View style={{ gap:20, paddingBottom:24 }}>
              {products.map(item => (
                <ScaleButton key={item.id} style={{ width:'100%' }} onPress={() => { setSelectedProductId(item.id); navigateTo('ItemDetail'); }}>
                  <View style={{ flexDirection:'row', width:'100%', gap:16 }}>
                    <Image source={item.img} style={{ width:110, height:100, borderRadius:8, backgroundColor:C.white }} resizeMode="cover" />
                    <View style={{ flex:1, justifyContent:'space-between', paddingVertical:4 }}>
                      <Text style={{ fontSize:17, fontWeight:'600', color:C.dark }}>{item.name}</Text>
                      <View style={{ flexDirection:'row', alignItems:'baseline' }}>
                        <Text style={{ fontSize:20, fontWeight:'bold', color:C.dark }}>{item.price}</Text>
                        <Text style={{ fontSize:14, color:C.muted }}> € / {item.unit}</Text>
                      </View>
                      <View style={{ flexDirection:'row', gap:16, marginTop:8 }}>
                        <TouchableOpacity style={[s.iconBtn, likedProducts[item.id]&&s.iconBtnLiked]} onPress={() => toggleLike(item.id)}>
                          <Ionicons name={likedProducts[item.id]?'heart':'heart-outline'} size={20} color={likedProducts[item.id]?C.red:C.muted} />
                        </TouchableOpacity>
                        <TouchableOpacity style={s.iconBtnGreen} onPress={() => handleAddToCart(item.name)}>
                          <Feather name="plus" size={20} color={C.white} />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </ScaleButton>
              ))}
              {products.length===0 && <View style={{ paddingVertical:40, alignItems:'center' }}><Text style={{ color:C.muted, fontSize:15 }}>Aucun produit trouvé</Text></View>}
            </View>
          </ScrollView>
          {renderBottomTabBar('categories')}
        </View>
      </SafeAreaView>
    );
  };

  // ─── Item Detail ──────────────────────────────────────────────────────────
  const renderItemDetail = () => {
    const p = PRODUCT_CATALOG.find(p => p.id===selectedProductId)||PRODUCT_CATALOG[0];
    return (
      <View style={{ flex:1, backgroundColor:C.bg }}>
        <View style={{ height:SCREEN_HEIGHT*0.35, backgroundColor:'#ECF5EB' }}>
          <Image source={p.img} style={{ width:'100%', height:'100%' }} resizeMode="cover" />
          <ScaleButton onPress={() => navigateTo('ProductsList')} style={{ position:'absolute', top:48, left:20, width:44, height:44, borderRadius:22, backgroundColor:'rgba(0,0,0,0.2)', justifyContent:'center', alignItems:'center' }}>
            <Ionicons name="chevron-back" size={24} color={C.white} />
          </ScaleButton>
          <View style={{ position:'absolute', bottom:24, flexDirection:'row', gap:8, left:'50%', transform:[{ translateX:-18 }] }}>
            <View style={{ width:8, height:8, borderRadius:4, backgroundColor:C.white }} />
            <View style={{ width:8, height:8, borderRadius:4, backgroundColor:'rgba(255,255,255,0.4)' }} />
            <View style={{ width:8, height:8, borderRadius:4, backgroundColor:'rgba(255,255,255,0.4)' }} />
          </View>
        </View>
        <View style={{ flex:1, backgroundColor:C.bg, borderTopLeftRadius:30, borderTopRightRadius:30, marginTop:-5, paddingTop:30, paddingHorizontal:24 }}>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom:40 }}>
            <Text style={{ fontSize:28, fontWeight:'bold', color:C.dark, marginBottom:8 }}>{p.name}</Text>
            <View style={{ flexDirection:'row', alignItems:'baseline', marginBottom:4 }}>
              <Text style={{ fontSize:28, fontWeight:'bold', color:C.dark }}>{p.price}</Text>
              <Text style={{ fontSize:18, color:C.muted }}> € / {p.unit}</Text>
            </View>
            <Text style={{ fontSize:15, color:C.green, fontWeight:'600', marginBottom:20 }}>{p.approx}</Text>
            <Text style={{ fontSize:20, fontWeight:'bold', color:C.dark, marginBottom:10 }}>{p.origin}</Text>
            <Text style={{ fontSize:14, color:C.muted, lineHeight:22, marginBottom:24 }}>{p.desc}</Text>
            <View style={{ flexDirection:'row', gap:16, marginTop:10 }}>
              <TouchableOpacity style={[s.iconBtnLg, likedProducts[p.id]&&s.iconBtnLiked]} onPress={() => toggleLike(p.id)}>
                <Ionicons name={likedProducts[p.id]?'heart':'heart-outline'} size={24} color={likedProducts[p.id]?C.red:C.muted} />
              </TouchableOpacity>
              <ScaleButton style={[s.btnGreen, { flex:1, flexDirection:'row', gap:8 }]} onPress={() => handleAddToCart(p.name)}>
                <Feather name="shopping-cart" size={20} color={C.white} />
                <Text style={s.btnGreenText}>ADD TO CART</Text>
              </ScaleButton>
            </View>
          </ScrollView>
        </View>
      </View>
    );
  };

  // ─── Checkout ─────────────────────────────────────────────────────────────
  const renderCheckout = () => {
    const lastFour = savedCardNumber.split(' ').pop()||'4747';
    return (
      <SafeAreaView style={s.screen}>
        <View style={s.screenInner}>
          <View style={s.headerRow}>
            <ScaleButton onPress={() => navigateTo('ProductsList')} style={s.backBtn}><Ionicons name="chevron-back" size={24} color={C.dark} /></ScaleButton>
            <Text style={s.pageTitle2}>Checkout</Text>
          </View>
          <ScrollView showsVerticalScrollIndicator={false} style={{ flex:1, marginTop:12 }}>
            <View style={{ gap:24, paddingBottom:24 }}>
              <View style={{ gap:12 }}>
                <View style={{ flexDirection:'row', justifyContent:'space-between', alignItems:'center' }}>
                  <Text style={s.sectionTitle}>Payment method</Text>
                  <TouchableOpacity onPress={() => navigateTo('Payment')}><Text style={s.changeBtn}>CHANGE</Text></TouchableOpacity>
                </View>
                <View style={{ flexDirection:'row', alignItems:'center', paddingVertical:4 }}>
                  <Ionicons name="card-outline" size={24} color={C.dark} style={{ marginRight:16 }} />
                  <Text style={{ fontSize:15, color:C.muted }}>**** **** **** {lastFour}</Text>
                </View>
              </View>
              <View style={{ gap:12 }}>
                <View style={{ flexDirection:'row', justifyContent:'space-between', alignItems:'center' }}>
                  <Text style={s.sectionTitle}>Delivery address</Text>
                  <TouchableOpacity onPress={() => Alert.alert('Adresse','Modification indisponible dans la maquette.')}><Text style={s.changeBtn}>CHANGE</Text></TouchableOpacity>
                </View>
                <View style={{ flexDirection:'row', alignItems:'flex-start', paddingVertical:4 }}>
                  <Ionicons name="home-outline" size={24} color={C.dark} style={{ marginRight:16, marginTop:2 }} />
                  <View>
                    <Text style={{ fontSize:15, fontWeight:'600', color:C.dark, marginBottom:2 }}>Alexandra Smith</Text>
                    <Text style={{ fontSize:14, color:C.muted }}>Cēsu 31 k-2 9.st, SIA Chili</Text>
                    <Text style={{ fontSize:14, color:C.muted }}>Rīga, LV-1012, Latvia</Text>
                  </View>
                </View>
              </View>
              <View style={{ gap:12 }}>
                <View style={{ flexDirection:'row', justifyContent:'space-between', alignItems:'center' }}>
                  <Text style={s.sectionTitle}>Delivery options</Text>
                  <TouchableOpacity onPress={() => Alert.alert('Livraison','Option changée.')}><Text style={s.changeBtn}>CHANGE</Text></TouchableOpacity>
                </View>
                {[{ id:'pickup', icon:'location-outline', label:"I'll pick it up myself", lib:'ion' },
                  { id:'courier', icon:'truck-delivery-outline', label:'By courier', lib:'mat' },
                  { id:'drone', icon:'drone', label:'By drone', lib:'mat' }].map(opt => (
                  <ScaleButton key={opt.id} style={{ width:'100%' }} onPress={() => setDeliveryOption(opt.id)}>
                    <View style={{ flexDirection:'row', alignItems:'center', paddingVertical:6 }}>
                      {opt.lib==='ion'
                        ? <Ionicons name={opt.icon} size={22} color={deliveryOption===opt.id?C.dark:C.muted} style={{ marginRight:12 }} />
                        : <MaterialCommunityIcons name={opt.icon} size={22} color={deliveryOption===opt.id?C.dark:C.muted} style={{ marginRight:12 }} />}
                      <Text style={{ flex:1, fontSize:15, color:deliveryOption===opt.id?C.dark:C.muted, fontWeight:deliveryOption===opt.id?'600':'400' }}>{opt.label}</Text>
                      {deliveryOption===opt.id && <Ionicons name="checkmark" size={20} color={C.purple} />}
                    </View>
                  </ScaleButton>
                ))}
              </View>
              <View style={{ flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginTop:10 }}>
                <Text style={s.sectionTitle}>Non-contact delivery</Text>
                <Switch trackColor={{ false:'#E2E2E2', true:C.purpleLight }} thumbColor={nonContact?C.purple:C.white} ios_backgroundColor="#E2E2E2" onValueChange={setNonContact} value={nonContact} />
              </View>
            </View>
          </ScrollView>
          {renderBottomTabBar('cart')}
        </View>
      </SafeAreaView>
    );
  };

  // ─── Payment ──────────────────────────────────────────────────────────────
  const renderPayment = () => (
    <SafeAreaView style={s.screen}>
      <KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':'height'} style={{ flex:1 }}>
        <View style={s.screenInner}>
          <View style={s.headerRow}>
            <ScaleButton onPress={() => navigateTo('Checkout')} style={s.backBtn}><Ionicons name="chevron-back" size={24} color={C.dark} /></ScaleButton>
            <Text style={s.pageTitle2}>Credit / Debit card</Text>
          </View>
          <ScrollView showsVerticalScrollIndicator={false} style={{ flex:1, marginTop:12 }}>
            {/* Card visual */}
            <View style={{ width:'100%', height:190, marginBottom:10 }}>
              <View style={{ flex:1, borderRadius:16, backgroundColor:C.purple, padding:24, justifyContent:'space-between', overflow:'hidden' }}>
                <View style={{ position:'absolute', width:300, height:300, borderRadius:150, backgroundColor:'rgba(255,255,255,0.05)', top:-150, right:-50 }} />
                <View style={{ flexDirection:'row', justifyContent:'space-between', alignItems:'center' }}>
                  <View style={{ width:38, height:28, borderRadius:4, backgroundColor:'#FFB63D' }} />
                  <View style={{ position:'relative', width:44, height:28 }}>
                    <View style={{ position:'absolute', width:24, height:24, borderRadius:12, backgroundColor:'#EB001B', zIndex:2 }} />
                    <View style={{ position:'absolute', width:24, height:24, borderRadius:12, backgroundColor:'#F79E1B', right:0, opacity:0.85 }} />
                  </View>
                </View>
                <Text style={{ color:C.white, fontSize:18, fontWeight:'bold', letterSpacing:4, fontFamily:Platform.OS==='ios'?'Courier New':'monospace', marginVertical:14 }}>{cardNumber||'4747 4747 4747 4747'}</Text>
                <View style={{ flexDirection:'row', justifyContent:'space-between' }}>
                  <View>
                    <Text style={{ fontSize:8, color:'rgba(255,255,255,0.6)', letterSpacing:1, marginBottom:2 }}>CARD HOLDER</Text>
                    <Text style={{ fontSize:12, fontWeight:'600', color:C.white }}>{cardHolder.toUpperCase()}</Text>
                  </View>
                  <View style={{ alignItems:'flex-end' }}>
                    <Text style={{ fontSize:8, color:'rgba(255,255,255,0.6)', letterSpacing:1, marginBottom:2 }}>EXPIRES</Text>
                    <Text style={{ fontSize:12, fontWeight:'600', color:C.white }}>{cardExpiry}</Text>
                  </View>
                </View>
              </View>
            </View>
            <ScaleButton style={s.cameraScan} onPress={() => { setCardHolder('Alexandra Smith'); setCardNumber('4747 4747 4747 4747'); setCardExpiry('07/21'); setCardCvc('474'); Alert.alert('Scan','Informations pré-remplies.'); }}>
              <Feather name="camera" size={24} color={C.muted} />
            </ScaleButton>
            <View style={{ gap:16 }}>
              <View style={{ gap:8 }}>
                <Text style={s.inputLabel}>Name on card</Text>
                <TextInput style={s.input} placeholder="Alexandra Smith" placeholderTextColor={C.muted} value={cardHolder} onChangeText={setCardHolder} />
              </View>
              <View style={{ gap:8 }}>
                <Text style={s.inputLabel}>Card number</Text>
                <View style={[s.input, { flexDirection:'row', alignItems:'center', paddingHorizontal:0 }]}>
                  <TextInput style={{ flex:1, height:'100%', paddingHorizontal:16, fontSize:15, color:C.dark }} placeholder="4747 4747 4747 4747" placeholderTextColor={C.muted} keyboardType="numeric" value={cardNumber} onChangeText={handleCardNumberChange} />
                  <View style={{ position:'relative', width:30, height:18, marginRight:12 }}>
                    <View style={{ position:'absolute', width:14, height:14, borderRadius:7, backgroundColor:'#EB001B', zIndex:2 }} />
                    <View style={{ position:'absolute', width:14, height:14, borderRadius:7, backgroundColor:'#F79E1B', right:0, opacity:0.85 }} />
                  </View>
                </View>
              </View>
              <View style={{ flexDirection:'row', gap:16 }}>
                <View style={{ flex:1.2, gap:8 }}>
                  <Text style={s.inputLabel}>Expiry date</Text>
                  <TextInput style={s.input} placeholder="MM/YY" placeholderTextColor={C.muted} keyboardType="numeric" value={cardExpiry} onChangeText={handleExpiryChange} />
                </View>
                <View style={{ flex:1, gap:8 }}>
                  <Text style={s.inputLabel}>CVC</Text>
                  <View style={[s.input, { flexDirection:'row', alignItems:'center', paddingHorizontal:0 }]}>
                    <TextInput style={{ flex:1, height:'100%', paddingHorizontal:16, fontSize:15, color:C.dark }} placeholder="123" placeholderTextColor={C.muted} keyboardType="numeric" secureTextEntry value={cardCvc} onChangeText={handleCvcChange} />
                    <Feather name="lock" size={16} color={C.muted} style={{ marginRight:12 }} />
                  </View>
                </View>
              </View>
              <ScaleButton style={[s.btnGreen, { marginTop:12, marginBottom:40 }]} onPress={savePaymentCard}>
                <Text style={s.btnGreenText}>USE THIS CARD</Text>
              </ScaleButton>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );

  // ─── Profile ──────────────────────────────────────────────────────────────
  const renderProfile = () => {
    const lastFour = savedCardNumber.split(' ').pop()||'4747';
    const menuItems = [
      { icon:'receipt-outline', label:'My Orders', action:() => Alert.alert('Commandes','Aucune commande passée.') },
      { icon:'location-outline', label:'Delivery Addresses', action:() => Alert.alert('Adresse','Cēsu 31 k-2 9.st, SIA Chili, Rīga, LV-1012, Latvia') },
      { icon:'card-outline', label:`Payment Method (**** ${lastFour})`, action:() => navigateTo('Payment') },
      { icon:'settings-outline', label:'Settings', action:() => Alert.alert('Paramètres','Paramètres de l\'application') },
    ];
    return (
      <SafeAreaView style={s.screen}>
        <View style={s.screenInner}>
          <ScrollView showsVerticalScrollIndicator={false} style={{ flex:1 }}>
            <View style={{ alignItems:'center', paddingVertical:30, borderBottomWidth:1, borderBottomColor:C.border, marginBottom:20 }}>
              <View style={{ width:90, height:90, borderRadius:45, backgroundColor:C.purpleLight, justifyContent:'center', alignItems:'center', marginBottom:16, borderWidth:2, borderColor:C.white }}>
                <Text style={{ fontSize:32, fontWeight:'bold', color:C.purple }}>AS</Text>
              </View>
              <Text style={{ fontSize:22, fontWeight:'bold', color:C.dark, marginBottom:4 }}>{cardHolder}</Text>
              <Text style={{ fontSize:14, color:C.muted }}>alexandra.smith@example.com</Text>
            </View>
            <View style={{ backgroundColor:C.white, borderRadius:12, paddingHorizontal:16, marginBottom:30 }}>
              {menuItems.map((item, idx) => (
                <ScaleButton key={item.label} style={{ width:'100%' }} onPress={item.action}>
                  <View style={{ flexDirection:'row', alignItems:'center', paddingVertical:16, borderBottomWidth:idx<menuItems.length-1?1:0, borderBottomColor:C.bg }}>
                    <Ionicons name={item.icon} size={22} color={C.dark} />
                    <Text style={{ flex:1, fontSize:15, fontWeight:'600', color:C.dark, marginLeft:14 }}>{item.label}</Text>
                    <Ionicons name="chevron-forward" size={18} color={C.muted} />
                  </View>
                </ScaleButton>
              ))}
              <View style={{ flexDirection:'row', alignItems:'center', justifyContent:'space-between', paddingVertical:16 }}>
                <View style={{ flexDirection:'row', alignItems:'center' }}>
                  <Ionicons name="notifications-outline" size={22} color={C.dark} />
                  <Text style={{ fontSize:15, fontWeight:'600', color:C.dark, marginLeft:14 }}>Enable Notifications</Text>
                </View>
                <Switch trackColor={{ false:'#E2E2E2', true:C.purpleLight }} thumbColor={nonContact?C.purple:C.white} ios_backgroundColor="#E2E2E2" onValueChange={setNonContact} value={nonContact} />
              </View>
            </View>
            <ScaleButton style={s.logoutBtn} onPress={() => Alert.alert('Déconnexion','Réinitialiser ?',[{ text:'Annuler', style:'cancel' },{ text:'Réinitialiser', onPress:() => { setCartCount(0); setCardHolder('Alexandra Smith'); setCardNumber('4747 4747 4747 4747'); setCardExpiry('07/21'); setCardCvc('474'); setSavedCardNumber('4747 4747 4747 4747'); navigateTo('Splash'); } }])}>
              <Text style={{ color:C.red, fontSize:15, fontWeight:'bold' }}>Log Out</Text>
            </ScaleButton>
          </ScrollView>
          {renderBottomTabBar('profile')}
        </View>
      </SafeAreaView>
    );
  };

  const renderScreen = () => {
    switch(currentScreen) {
      case 'Splash': return renderSplash();
      case 'Categories': return renderCategories();
      case 'ProductsList': return renderProductsList();
      case 'ItemDetail': return renderItemDetail();
      case 'Checkout': return renderCheckout();
      case 'Payment': return renderPayment();
      case 'Profile': return renderProfile();
      default: return renderSplash();
    }
  };

  return (
    <View style={{ flex:1, backgroundColor:C.bg }}>
      <StatusBar barStyle={currentScreen==='Splash'?'light-content':'dark-content'} />
      <Animated.View style={{ flex:1, opacity:fadeAnim, transform:[{ translateY:slideAnim }] }}>
        {renderScreen()}
      </Animated.View>
      {showWelcome && (
        <Animated.View style={[{ position:'absolute', top:0, left:0, right:0, bottom:0, backgroundColor:'rgba(45,12,87,0.45)', justifyContent:'center', alignItems:'center', zIndex:9999 }, { opacity:welcomeFade }]}>
          {confettiParticles.map((p, idx) => (
            <Animated.View key={idx} style={[{ position:'absolute', width:p.size, height:p.size, borderRadius:p.shape==='circle'?p.size/2:2, backgroundColor:p.color, left: p.startX, top: p.startY }, { transform:[{ translateX:p.tx }, { translateY:p.ty }, { rotate:p.rot.interpolate({ inputRange:[-360,360], outputRange:['-360deg','360deg'] }) }] }]} />
          ))}
          <Animated.View style={[{ backgroundColor:C.white, borderRadius:24, padding:30, width:'85%', alignItems:'center' }, { transform:[{ scale:welcomeScale }] }]}>
            <View style={{ width:72, height:72, borderRadius:36, backgroundColor:C.purpleLight, justifyContent:'center', alignItems:'center', marginBottom:20 }}>
              <Ionicons name="sparkles" size={32} color={C.purple} />
            </View>
            <Text style={{ fontSize:24, fontWeight:'bold', color:C.dark, marginBottom:10, textAlign:'center' }}>Bienvenue ! 🌟</Text>
            <Text style={{ fontSize:15, color:C.muted, lineHeight:22, textAlign:'center' }}>Bienvenue chez Grocery Express. Vos produits frais livrés en un instant !</Text>
          </Animated.View>
        </Animated.View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex:1, backgroundColor:C.bg },
  screenInner: { flex:1, paddingHorizontal:20, justifyContent:'space-between' },
  pageTitle: { fontSize:28, fontWeight:'bold', color:C.dark, marginTop:20, marginBottom:10 },
  pageTitle2: { fontSize:22, fontWeight:'bold', color:C.dark },
  headerRow: { flexDirection:'row', alignItems:'center', paddingVertical:14, gap:16 },
  backBtn: { width:44, height:44, justifyContent:'center', alignItems:'center' },
  searchBar: { flexDirection:'row', alignItems:'center', backgroundColor:C.white, borderRadius:24, borderWidth:1, borderColor:C.border, height:48, paddingHorizontal:16, marginVertical:12 },
  searchInput: { flex:1, fontSize:16, color:C.dark },
  catCard: { backgroundColor:C.white, borderWidth:1, borderColor:C.border, borderRadius:8, width:'47%', marginBottom:16, overflow:'hidden' },
  sectionTitle: { fontSize:18, fontWeight:'bold', color:C.dark },
  changeBtn: { color:C.purple, fontSize:14, fontWeight:'bold', letterSpacing:1 },
  btnGreen: { width:'100%', height:56, backgroundColor:C.green, borderRadius:8, justifyContent:'center', alignItems:'center', flexDirection:'row' },
  btnGreenText: { color:C.white, fontSize:15, fontWeight:'600', letterSpacing:1 },
  btnGhost: { width:'100%', height:48, justifyContent:'center', alignItems:'center', marginTop:8 },
  iconBtn: { width:44, height:44, borderWidth:1, borderColor:C.border, borderRadius:8, backgroundColor:C.white, justifyContent:'center', alignItems:'center' },
  iconBtnLiked: { backgroundColor:'#FFE5EC', borderColor:C.red },
  iconBtnGreen: { width:44, height:44, borderRadius:8, backgroundColor:C.green, justifyContent:'center', alignItems:'center' },
  iconBtnLg: { width:56, height:56, borderWidth:1, borderColor:C.border, borderRadius:8, backgroundColor:C.white, justifyContent:'center', alignItems:'center' },
  tabBar: { height:60, backgroundColor:C.white, borderTopWidth:1, borderTopColor:C.border, flexDirection:'row', justifyContent:'space-around', alignItems:'center', marginHorizontal:-20 },
  tabBtn: { width:60, height:'100%', justifyContent:'center', alignItems:'center' },
  badge: { position:'absolute', top:2, right:2, backgroundColor:C.green, minWidth:18, height:18, borderRadius:9, justifyContent:'center', alignItems:'center', borderWidth:2, borderColor:C.white, paddingHorizontal:2 },
  badgeText: { color:C.white, fontSize:9, fontWeight:'bold' },
  pill: { paddingHorizontal:16, paddingVertical:8, backgroundColor:C.white, borderRadius:16, borderWidth:1, borderColor:C.border },
  pillText: { color:C.muted, fontSize:13, fontWeight:'500' },
  pillActive: { paddingHorizontal:16, paddingVertical:8, backgroundColor:C.purpleLight, borderRadius:16, flexDirection:'row', alignItems:'center' },
  pillActiveText: { color:C.purple, fontSize:13, fontWeight:'600' },
  cameraScan: { height:56, borderWidth:1, borderStyle:'dashed', borderColor:C.border, backgroundColor:C.white, borderRadius:8, justifyContent:'center', alignItems:'center', marginBottom:16 },
  input: { height:48, borderRadius:8, borderWidth:1, borderColor:C.border, backgroundColor:C.white, paddingHorizontal:16, fontSize:15, color:C.dark },
  inputLabel: { fontSize:14, fontWeight:'500', color:C.muted },
  logoutBtn: { width:'100%', height:52, borderWidth:2, borderColor:C.red, borderRadius:8, justifyContent:'center', alignItems:'center', marginBottom:40 },
});
